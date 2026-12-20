# Progress

Updated: Sun 20 Dec 2026, 09:45 UTC. Deadline: Wed 23 Dec 2026, 18:29 UTC. Target submit: Wed 23 Dec 15:00 UTC.

## Done (local prep, no accounts, no pushes, no model spend)

- Read the event rules, Rules tab, Resources tab, Tirion docs, Omega docs, SonarQube Cloud docs. Summary in `docs/RUNBOOK.md` and the hand-off message.
- Local git repo at `~/.t3/projects/night-shift`.
- `target/`: seven fixture tests with five seeded failure classes and one control.
- `docs/DESIGN.md`: agents, fingerprint, evidence conditions, classification rules, checkpoints, logs, caps.
- `docs/TIRION_PROMPT.md`: the prompt to paste into Tirion.
- `docs/RUNBOOK.md`: critical path, user-only steps, commands, video outline.
- `README.md` skeleton, `LICENSE` (MIT), `.env.example`, `.gitignore`.
- `sonar-project.properties` and `.github/workflows/sonar.yml` drafts (CI-based analysis with lcov).
- `package.json` with `npm test` (coverage to `coverage/lcov.info`) and `npm run test:target`.

## Evidence

- Fixtures measured on 2026-12-20 on this Mac (arm64, Node v24.23.0, 40 runs per row):
  - `text.test.js` fails 40/40 (bug).
  - `dates.test.js` passes 40/40 with `TZ=UTC`, fails 40/40 with `TZ=Asia/Kolkata`.
  - `ids.test.js` fails 4/40 parallel, 8/40 serial.
  - `timing.test.js` fails 8/40 parallel, 6/40 serial, 4/40 under Kolkata run; later 1/40 idle and 5/40 with 12 busy loops (noisy, weak stress contrast). `ids.test.js` later 5/40 idle, 3/40 stress (no stress effect, as intended). The stress run was cut off by a session shutdown; no busy loops were left running (checked).
  - `store-a` and `store-b`: exactly one fails in every parallel run (12/12 and 40/40 across two checks); none fail serial (0/12).
- `npm test` script verified in a scratch copy: writes `coverage/lcov.info`.
- Omega npm package `@future-agi/omega-core@1.8.1` (Apache-2.0, Node >=22.18) exports `AgentWorkflowRunner`, `FileWorkflowRunStore`, `defineWorkflow`, `toolStep`, `agentStep`, `createOmega`, `runAgent`, `maxTurns`, `spendBudget`.
- Mac is Apple silicon (Tirion supported). Ollama 0.40.19 has `qwen3.5:9b` (tools and reasoning, 262k context, about 32 tokens/s, tool call verified). It is the default `OMEGA_MODEL`: `ollama:qwen3.5:9b`.
- Reported by the user's session at 09:40 UTC (not checked by me):
  - WeMakeDevs: signed in, Night Shift shows REGISTERED (solo, no team).
  - Tirion 0.5.0.983 installed with Tirion Desktop. `tirion doctor` is all ok. All roles use model profile `local-qwen` (Ollama `qwen3.5:9b`). Session trace uploads are off. Basic usage telemetry is still on.
  - Headless test `tirion --prompt ... --max-model-requests 2 --timeout 240` worked at $0.00.

## Remaining

Needs the user: public GitHub repo, SonarQube Cloud sign-up, import and `SONAR_TOKEN` secret, star Omega, license OK, recording setup, social posts, feedback form, submission. Done by the user: WeMakeDevs registration, Tirion install and model choice (local Ollama).

Then:
1. Tirion builds P0 (reproducer, classifier, reporter, checkpoints, dedupe, logs, caps) with tests at 80% or more coverage.
2. Tirion builds P1 (fixer, retester on local branches).
3. SonarQube gate green on main.
4. 20-minute dry run. Pull-the-plug test, recorded.
5. Code freeze. 8 h unattended run (start by Tue 22 Dec 16:00 UTC at the latest; recommended Mon 21 Dec 18:00 UTC).
6. Commit the run log. Final README. Demo video (3 min or less). Feedback form. Submit by Wed 23 Dec 15:00 UTC.

## Open risks

- Sonar gate name: the event says "the event's SonarQube quality gate". The rules do not name it. Assume the default "Sonar way" (new code: coverage at least 80%, duplication at most 3%, no new bugs or vulnerabilities, hotspots reviewed, rating A). Confirm on Discord.
- Submission URL: the pages give no direct link. It is on the WeMakeDevs project page after registration.
- Tirion usage data goes to Sonar by default.
- Headline says "$5,000 in prizes"; listed cash prizes total $3,500.
