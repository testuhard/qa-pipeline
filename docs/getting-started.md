# Getting Started

This walkthrough takes you from a fresh clone to seeing the multi-agent QA pipeline produce a real test suite against the demo app.

## Prerequisites

- **Node.js 20** or later
- **pnpm 9** or later — `npm install -g pnpm`
- Git
- About 5 minutes

## 1. Clone and install

```bash
git clone https://github.com/[your-handle]/qa-pipeline.git
cd qa-pipeline
pnpm install
pnpm e2e:install      # downloads Chromium (~150 MB)
```

## 2. Run the demo app

In one terminal:

```bash
pnpm dev
```

The app is now running at <http://localhost:3000>. The login page tells you the demo credentials.

```
demo@qa-pipeline.dev / pipeline123
```

You can poke around manually — sign in, add a todo, toggle one, sign out. This is the system under test.

## 3. Run the test suite

In a second terminal:

```bash
pnpm e2e               # full suite
pnpm e2e:ui            # interactive mode (recommended first time)
pnpm e2e:smoke         # only @smoke-tagged tests
```

A pass/fail summary appears in the terminal. The HTML report is at `e2e/playwright-report/index.html` (open with `pnpm e2e:report`).

## 4. Browse the worked demo run

The repo ships with a **complete pipeline run** preserved at:

```
e2e/.claude/artifacts/demo-001/
e2e/bug_reports/demo-001/
```

Open them in order to see what each agent produced:

| File | Agent | What it shows |
|---|---|---|
| `STATUS.json` | ORCHESTRATOR | Final pipeline state — every agent, every gate |
| `INSPECTOR-REPORT.md` | INSPECTOR | What changed, what could break, verified selectors |
| `TEST-PLAN.md` | ARCHITECT | 6 prioritised test cases in plain language |
| `MANUAL-TEST-CHECKLIST.md` | ARCHITECT | Manual companion checklist |
| `BUG-1-delete-without-confirmation.md` | HEALER | The one real defect the run surfaced |
| `SUMMARY.md` | SCRIBE | Roll-up of the run |
| `DESCRIPTIONS.md` | SCRIBE | Draft commit / PR / task descriptions |

The test code those artifacts describe is committed in `e2e/tests/` and `e2e/page-objects/`.

## 5. Run your own pipeline

The framework is designed for use with an AI coding assistant (Claude Code, Cursor, Copilot) that can read the markdown skill files and act on them. To trigger the pipeline, open the repo in your assistant and say:

> "Let's test commit `<sha>`."
>
> or
>
> "Let's test the diff I just pasted."

The assistant should:

1. Read `e2e/.claude/agents.md`.
2. Recognise the trigger phrase and load `e2e/.claude/skills/QA-START.md`.
3. Confirm a plan with you and wait for `OK`.
4. Invoke `INSPECTOR.md`, then `ARCHITECT.md`, then `ENGINEER.md`, with you approving at each gate.
5. Produce a full artifact set under `e2e/.claude/artifacts/[your-RUN-ID]/`.

If the assistant doesn't pick this up automatically, point it at the entry file:

> "Follow `e2e/.claude/skills/agents/INSPECTOR.md`. Input: `<sha>` `standard`."

## 6. Customise the framework for your project

Open `e2e/.claude/council.config.json`. Every framework behaviour reads from this file:

- `project.appBaseUrl` — where the system under test runs
- `project.baseBranch` — what `git diff` compares against
- `scope.writeAllowed` / `writeForbidden` — what paths agents may touch
- `pipeline.engineerSentinelMaxLoops` — how many code-review cycles before escalating
- `pipeline.healerRepairAttempts` — how many self-repair tries before logging a bug

Change one value and every agent honours it. No agent file mentions a specific path, environment, or repo name — that's all in the config.

## Where to next

- **[how-it-works.md](how-it-works.md)** — the full architecture
- **[agent-reference.md](agent-reference.md)** — what each agent does, in detail
- **[design-decisions.md](design-decisions.md)** — design decisions and rationale

## Troubleshooting

**`Error: connect ECONNREFUSED 127.0.0.1:3000` during `pnpm e2e`**
The demo app isn't running. Either start `pnpm dev` in a separate terminal, or let Playwright start it automatically — `playwright.config.ts` has a `webServer` block that does this.

**`Error: browserType.launch: Executable doesn't exist`**
Run `pnpm e2e:install` to download Chromium.

**Tests pass locally but fail in CI**
Check the uploaded `playwright-report` artifact from the failing GitHub Actions run. Traces and screenshots are kept for 14 days.
