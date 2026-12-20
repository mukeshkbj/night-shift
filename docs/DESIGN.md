# Design: flaky test investigator

The investigator runs on Omega. Tirion builds it. It finds failing tests in `target/`, reproduces each failure, classifies the cause, retests, and writes one report with evidence.

## Roles (Omega agents)

| Agent | Job | Uses an LLM? |
|---|---|---|
| `reproducer` | Runs the suite. Re-runs each failing test under a fixed set of conditions. Writes evidence. | No. Tool steps only. |
| `classifier` | Applies the rules below to the evidence. Writes a label and a one-paragraph explanation. | Yes, one call per new fingerprint. |
| `fixer` | For classified failures, asks Tirion (headless) for a fix on a local branch. | Tirion's model. Capped. |
| `retester` | Re-runs the test on the fix branch under the same conditions. Reads the SonarQube gate result for the branch. | No. |
| `reporter` | Writes the single final report. Skips fingerprints already reported. | Yes, one call at the end. |

Hand-offs: `reproducer` to `classifier` to `fixer` to `retester` to `reporter`. Each hand-off passes a fingerprint and an evidence file path, not file contents.

Build order (cut from the bottom if time runs out):
1. P0: `reproducer`, `classifier`, `reporter`, checkpoints, dedupe, logs, caps.
2. P1: `fixer` and `retester` on local branches. No push.
3. P2: `retester` reads the SonarQube gate for the fix branch. Nothing is accepted until the gate passes.

## Omega mapping

- Workflow with one step per phase, checkpoint after each step: cookbook recipe 39 (`crash-safe-workflow`).
- Hand-offs between agents: recipe 45 (`triage-handoff-desk`).
- Repeating cycles: a loop in the runner. Recipe 41 (`nightly-scheduled-agent`) is the reference if scheduled runs are wanted.
- Package names on npm: `@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`. The recipes import `@omega/core`. That scope on npm belongs to a third party. Never install it.
- Verified in `@future-agi/omega-core@1.8.1`: `AgentWorkflowRunner`, `FileWorkflowRunStore`, `defineWorkflow`, `toolStep`, `agentStep`, `createOmega`, `runAgent`, `maxTurns`, `spendBudget`, Ollama support.

## Fingerprint (dedupe key)

`sha256(testFile + "::" + testName + "::" + normalizedMessage)`, first 12 hex characters.
`normalizedMessage` is the first line of the failure message with digit runs replaced by `#` (so "took 12.31 ms" and "took 14.02 ms" match).

The ledger `state/ledger.json` maps fingerprint to `{ firstSeen, lastSeen, label, evidencePath, reportedInRun }`. A fingerprint is reported once per run and never twice.

## Evidence conditions

For each failing test, run it `N = 20` times per condition per cycle (counts add up across cycles):

| Condition | How |
|---|---|
| `parallel` | `node --test <all target tests>` (default concurrency) |
| `serial` | `node --test --test-concurrency=1 <all target tests>` |
| `isolated` | `node --test --test-name-pattern=<name> <file>` |
| `tz-utc`, `tz-kolkata`, `tz-la` | isolated, with `TZ=UTC`, `TZ=Asia/Kolkata`, `TZ=America/Los_Angeles` |
| `stress` | isolated, with as many busy-loop processes running as there are CPU cores |

Stored per condition: runs, failures, first failure message, durations.

## Classification rules

Apply in order. `p` is the failure rate.

1. Zero failures in every condition: `not-reproduced`. Record the runs and the rule-of-three upper bound `3 / runs`.
2. `p = 1` in all conditions: `deterministic-bug`.
3. `p = 1` in at least one `tz-*` condition and `p = 0` in another: `environment-timezone`.
4. `p > 0` in `parallel`, `p = 0` in `serial` and `isolated`: `shared-resource-race`.
5. `0 < p < 1` in `isolated`, and `p(stress)` at least twice `p(isolated)`: `timing-sensitive`.
6. `0 < p < 1` in `isolated`, `p(stress)` close to `p(isolated)`: `intrinsic-random`.
7. Otherwise: `unclassified`. Keep the evidence. List it under unresolved issues.

The `classifier` LLM call may not change a label. It writes the explanation and a suggested fix direction only.

## Seeded failures in `target/` (ground truth for scoring the investigator)

| Test | Expected label | Measured on 2026-12-20 (idle M-series Mac, 40 runs) |
|---|---|---|
| `text.test.js` | `deterministic-bug` | fails 40/40 |
| `dates.test.js` | `environment-timezone` | passes 40/40 in UTC, fails 40/40 in Asia/Kolkata |
| `ids.test.js` | `intrinsic-random` | fails 4/40 and 8/40 (expected 12.5%) |
| `timing.test.js` | `timing-sensitive` | fails 1/40 to 8/40 idle (varies with background load), 5/40 under stress. The stress contrast is weak: rule 5 may return `unclassified` until real data tunes the threshold. |
| `store-a.test.js`, `store-b.test.js` | `shared-resource-race` | exactly one of the two fails in every parallel run (40/40), neither fails serial (0/40) |
| `stable.test.js` | none (control) | passes always |

The final report must match this table. Any mismatch goes under unresolved issues, not into the table.

## State, checkpoints, resume

All state lives under `state/` (git-ignored). Logs live under `runs/<runId>/` (committed).

- `state/checkpoint.json`: written to a temp file, then renamed. Holds `runId`, `cycle`, `step`, `fingerprint`, and the completed-step list.
- `state/ledger.json`: the dedupe ledger.
- Every step has an idempotency key `runId:cycle:fingerprint:step`. A step whose key is already recorded as done is skipped on resume.
- Evidence files: `state/evidence/<fingerprint>.json`, appended per cycle, written with temp file and rename.
- `--resume` loads the checkpoint and continues at the first step not recorded as done. The log says `resumed at <cycle>/<fingerprint>/<step>`.

Pull-the-plug test: `kill -9` the runner during a `reproducer` step. Restart with `--resume`. Expected: the log shows the resumed step, no step runs twice, and the run ends with exactly one `report.md`.

## Logs and report

- `runs/<runId>/run.log.jsonl`: one JSON object per line. Fields: `ts` (ISO 8601 UTC), `level`, `cycle`, `agent`, `step`, `fingerprint`, `event`, `detail`.
- `runs/<runId>/report.md`: written once, by the `reporter`. Sections: summary, failed tests table (fingerprint, label, evidence counts), evidence per test, changes (fix branches and retest results), unresolved issues, run facts (start, end, cycles, LLM calls, Tirion calls, stop reason).
- The log must show at least 6 hours between the first and last `ts`, with no `resume` event and no human input in that window.

## Hard caps (auto-stop)

All set in `.env` and checked by the runner. When any cap trips, the runner finishes the current step, writes the report with `stop reason: <cap>`, and exits with code 0.

| Cap | Default |
|---|---|
| `MAX_WALL_CLOCK_HOURS` | 8 |
| `MAX_CYCLES` | 40 |
| `MAX_LLM_CALLS` | 60 |
| `MAX_TIRION_CALLS` | 6 |
| Omega `maxTurns` per agent run | 4 |
| Omega `spendBudget` | set in USD, fail-closed (a blocked call never fires) |
| Tirion headless | `--max-model-requests 15 --timeout 600 --prompt-permission-mode fail-on-ask` |

Default model backend: local Ollama (`ollama:qwen2.5:7b-instruct`, already installed). Cost: zero. A hosted model needs the user's OK and a USD `spendBudget`.

An OS-level kill sits outside the runner: `perl -e 'alarm shift; exec @ARGV' 30600 node src/run.js ...` ends the process at 8.5 hours even if the runner hangs.

## Tests the build must include

Coverage on new code must be at least 80% for the gate. The investigator's unit tests cover: fingerprint normalisation, the classification rules (one case per rule), ledger dedupe, atomic checkpoint write and resume, cap triggers. Use `node --test` and the built-in coverage reporter. `target/` is excluded from coverage because its tests fail on purpose.

## Known limits

- The Mac already runs background processes that use CPU, so timing rates drift between runs.
- The `stress` condition uses busy loops. It raises timing failures on this Mac but is not a controlled load model.
- Rules 5 and 6 compare two rates. With `N = 20` per cycle, early cycles can mislabel. The label is recomputed each cycle as counts grow.
- Fix quality depends on the Tirion model. A fix counts only if it passes the retest and the SonarQube gate.
