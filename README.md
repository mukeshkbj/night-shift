# Night Shift: flaky test investigator

A small team of Omega agents that works overnight on one chore: it finds failing tests, reproduces each failure under controlled conditions, classifies the cause, retests, and writes one report with the evidence.

Built for the WeMakeDevs Night Shift hackathon with Tirion (build) and Omega (runtime), and checked by SonarQube Cloud.

> Status: skeleton. The agents in `src/` are not built yet. See `progress.md`.

## What the agents do

| Agent | Job |
|---|---|
| `reproducer` | Runs the suite, then re-runs each failing test in fixed conditions (parallel, serial, isolated, three time zones, CPU stress). |
| `classifier` | Labels each failure: `deterministic-bug`, `environment-timezone`, `shared-resource-race`, `timing-sensitive`, `intrinsic-random`, `not-reproduced`. |
| `fixer` | Asks Tirion (headless) for a fix on a local branch. |
| `retester` | Re-runs the test on the fix branch and reads the SonarQube gate. |
| `reporter` | Writes one report. Each failure is reported once. |

Full design: [docs/DESIGN.md](docs/DESIGN.md).

## Why you can leave it running

- Progress is saved after every step. A killed run resumes at the step it stopped on.
- Failures are deduplicated by fingerprint. A repeated failure adds evidence, not a second report.
- Every line of the log has a UTC timestamp: `runs/<runId>/run.log.jsonl`.
- Hard caps stop the run: wall clock, cycles, model calls, Tirion calls, spend.
- The default model is a local Ollama model. No key, no cost.

## The test target

`target/` is a tiny library with tests that fail on purpose:

| Test | Cause |
|---|---|
| `text.test.js` | A real bug. |
| `dates.test.js` | Depends on the machine time zone. |
| `ids.test.js` | Unseeded randomness. |
| `timing.test.js` | A timing limit that tight machines miss. |
| `store-a.test.js`, `store-b.test.js` | Two test files share one temp file. |
| `stable.test.js` | Control. Always passes. |

`target/` is excluded from SonarQube coverage and analysis because its tests fail by design.

## Run it

Requirements: Node.js 22.18 or later, [Ollama](https://ollama.com) with `qwen2.5:7b-instruct`.

```
npm install
cp .env.example .env
node src/run.js
```

Resume after a crash: `node src/run.js --resume`. More commands: [docs/RUNBOOK.md](docs/RUNBOOK.md).

## Results

To fill in after the runs:

- Long run: `runs/<runId>/` (start, end, cycles, report).
- Pull-the-plug test: `runs/<runId>/` (resumed step, single report).
- SonarQube Cloud: `<link>` (gate on main: passing).

## AI tools used

- Tirion: builds the investigator in `src/` and `test/`.
- Claude Code: prepared the test target in `target/`, the design in `docs/DESIGN.md`, the runbook and the CI config before the Tirion build.
- Omega: runs the agents.

## License

MIT. See [LICENSE](LICENSE).
