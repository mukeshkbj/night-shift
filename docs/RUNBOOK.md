# Runbook

All times UTC (same as UK time in December). Deadline: Wed 23 Dec 2026, 18:29 UTC (23:59 IST). Target submit time: Wed 23 Dec 15:00 UTC.

## Critical path (backwards from the deadline)

| Time (UTC) | Milestone | Slack if missed |
|---|---|---|
| Wed 23 Dec 15:00 | Submit repo, SonarQube link, log, video, feedback form on the WeMakeDevs project page. Save the confirmation. | 3.5 h to the deadline |
| Wed 23 Dec 12:00 | Video exported (3 min or less). README final. Social posts live (X and LinkedIn). | |
| Wed 23 Dec 10:00 | Run log committed under `runs/`. Gate passing on main. | |
| Tue 22 Dec 22:00 | Absolute latest start of the 6 h run. Ends about 04:00 Wed with an 8 h cap at 06:00. No retry possible. | none |
| Tue 22 Dec 16:00 | Latest safe start. A failed first attempt can restart by 22:00. | one retry |
| Mon 21 Dec 18:00 | Recommended start of the unattended run (8 h cap, ends Tue 02:00). | Tue is the retry day |
| Mon 21 Dec 15:00 | Pull-the-plug test recorded. 20-minute dry run clean. Gate green on main. Code frozen. | |
| Sun 20 Dec 15:00 to 23:00 | Accounts, repo, SonarQube import, Tirion builds P0. | |

Why code freeze at the start of the run: the rules say "no touching the agents for 6 hours in a row". Any edit or restart inside the window breaks it. Run the pull-the-plug test before the long run, not inside it.

Latest safe start of the 6 h run: **Tue 22 Dec 16:00 UTC.** Recommended: **Mon 21 Dec 18:00 UTC.**

## Steps only the user can do

1. Create or sign in to a WeMakeDevs account and register for Night Shift (https://www.wemakedevs.org/hackathons/nightshift).
2. Install Tirion (Apple silicon is supported): `curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh | sh`. Then `tirion doctor`. Pick a model in the setup wizard (Ollama needs no key). Tirion sends usage data to Sonar by default; decide before you start.
3. Create the public GitHub repo under `mukeshkbj` and push this folder.
4. Sign up for SonarQube Cloud with GitHub (free for public projects). Install its GitHub app. Import the repo. Set Administration > Analysis Method > Automatic Analysis to OFF (coverage needs CI-based analysis).
5. Put the organization key and project key into `sonar-project.properties`.
6. Create a SonarQube Cloud token. Add it as the GitHub Actions secret `SONAR_TOKEN`. Never paste it in a chat or a file.
7. Star `future-agi/omega` on GitHub (bonus draw).
8. Fill in the feedback form on Tirion and Omega. Post on X and LinkedIn tagging Sonar, Future AGI and WeMakeDevs (optional prize).
9. Submit on the WeMakeDevs project page.

## Commands

Install Omega packages (Tirion does this during the build):

```
npm install @future-agi/omega-core @future-agi/omega-sdk @future-agi/omega-memory
```

Check the fixtures fail as designed:

```
npm run test:target
TZ=Asia/Kolkata npm run test:target
```

Long run (the exact flags are set by the build; this is the shape):

```
cp .env.example .env
caffeinate -ims perl -e 'alarm shift; exec @ARGV' 30600 node src/run.js 2>&1 | tee -a runs/launch.out
```

Keep the Mac on AC power, the lid open, and Ollama running (`ollama serve`). `caffeinate` blocks idle sleep.

Pull-the-plug test:

```
node src/run.js &            # note the PID
kill -9 <PID>                # during a reproducer step
node src/run.js --resume     # log shows "resumed at ..."; one report.md
```

Dry run (20 minutes, proves caps and report):

```
MAX_WALL_CLOCK_HOURS=0.33 node src/run.js
```

## Demo video outline (3 minutes or less)

1. 0:00 to 0:40 Tirion building the project from the plan (screen recording from the start of the build).
2. 0:40 to 1:20 Agents working: cycle log lines, evidence per test, labels.
3. 1:20 to 2:00 Pull-the-plug: `kill -9`, restart, resumed step, single report.
4. 2:00 to 2:30 The 6 h log: first and last timestamps, no resume event.
5. 2:30 to 3:00 SonarQube gate passing on main. Report excerpt.

Cut from the existing recordings; do not stage anything. The rules disqualify faked logs and staged demos.

## Evidence to keep

- Screen recording of the Tirion build, from before the first prompt.
- `runs/<runId>/run.log.jsonl` and `report.md` for the long run, plus the pull-the-plug run.
- Screenshot or link of the SonarQube gate on main.
- Submission confirmation.
