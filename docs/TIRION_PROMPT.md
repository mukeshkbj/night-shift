# Prompt to paste into Tirion

Open Tirion in the repository root. Choose plan mode first. Paste the text below the line. Record the screen from before you paste.

---

Build the flaky test investigator described in `docs/DESIGN.md`. Read that file first, then `README.md` and `docs/RUNBOOK.md`. Plan first. Show me the plan before you write code.

Rules for this build:

1. Use Node.js 22.18 or later, plain JavaScript (ES modules), and `node --test`. Put code under `src/` and tests under `test/`. Do not touch `target/`.
2. Install `@future-agi/omega-core`, `@future-agi/omega-sdk` and `@future-agi/omega-memory` from npm. Never install anything from the `@omega` scope. Read the type definitions in `node_modules/@future-agi/omega-core/dist/` to find the real API. The Omega cookbook recipes 39, 41 and 45 import `@omega/core`; use the same API names from `@future-agi/omega-core`.
3. Build the agents in the priority order in `docs/DESIGN.md`: P0 first, then P1, then P2. Stop at the end of each level so I can commit.
4. The agents run on Omega. Reproduction and retest are tool steps. The LLM is used only where the design says so.
5. Save a checkpoint after every step. Resume must skip steps already done. Dedupe by fingerprint. Write timestamped JSON-lines logs to `runs/<runId>/run.log.jsonl`.
6. Implement every hard cap in the "Hard caps" table. A tripped cap ends the run cleanly and writes the report. Default the model to local Ollama. Do not call any hosted model unless I set the key myself.
7. Add `.env.example` with every setting. Never write a secret to a file.
8. Write unit tests as listed under "Tests the build must include". Run `npm test` and show me the coverage number.
9. Keep SonarQube passing. After each commit, check the SonarQube Cloud result for the project and fix new issues. The project key is in `sonar-project.properties`. Do not change the quality gate and do not add exclusions to hide issues.
10. Commit in small steps with clear messages. Do not push. I push.
11. Update `progress.md` after each step.

Done means: `npm test` passes with at least 80% coverage on `src/`, a 20-minute dry run with `MAX_WALL_CLOCK_HOURS=0.33` ends cleanly with one `report.md`, and a `kill -9` plus `--resume` test works as described under "Pull-the-plug test".
