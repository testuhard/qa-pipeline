# qa-pipeline

> A multi-agent QA framework that drives Playwright e2e tests via a council of specialized sub-agents.

`qa-pipeline` turns "let's test this PR" into a fully-traced workflow: a chain of seven sub-agents — Inspector, Architect, Engineer, Sentinel, Healer, Scribe, and a Selector-Gatherer — each with a single responsibility, structured artifacts between them, and human gates at the points that matter. The result is reproducible test generation that you can audit step-by-step instead of one big "AI wrote some tests" black box.

This repo is a complete, runnable portfolio piece: a Next.js demo app, a Playwright suite, the agent framework checked into `e2e/.claude/`, and a worked demo run with every intermediate artifact committed.

## Why this exists

Most "AI writes tests" demos hand the model a diff and pray. That fails because:

- The model invents selectors that don't exist.
- It produces tests with no traceability — you can't tell *why* it tested something.
- There's no quality gate, so flaky and brittle patterns ship straight to the repo.
- There's no separation between "the test failed because the code is broken" and "the test failed because the test is broken."

`qa-pipeline` splits that one prompt into seven roles, each with strict scope and verifiable output, and inserts two human gates so the engineer stays in control.

## The pipeline

```
QA-START (conversational entry)
    │
    ▼
INSPECTOR ──── analyzes diff, lists what could break, verifies selectors
    │              └─► (if selectors missing) SELECTOR-GATHERER
    ▼
ARCHITECT ──── writes test plan (TC-1..N, priorities, preconditions)
    │
    ▼
[GATE 1] ───── human reviews TEST-PLAN.md
    │
    ▼
ENGINEER ───── writes Playwright spec files + page objects
    │
    ▼
SENTINEL ───── audits code against 10 quality rules (loops to Engineer if needed)
    │
    ▼
HEALER ─────── runs the suite, repairs test-side failures, isolates real bugs
    │
    ▼
[GATE 2] ───── human reviews bug reports
    │
    ▼
SCRIBE ─────── commits artifacts, writes SUMMARY.md
```

Every agent reads from and writes to `e2e/.claude/artifacts/[RUN-ID]/` so any step can be re-run independently.

## Design highlights

| Decision | Why |
|---|---|
| **Config-driven scope** (`council.config.json`) | Hard write/read constraints live in config, not hardcoded in every agent file. |
| **Provenance frontmatter** on artifacts | Every artifact records `runId`, `producedBy`, `producedAt`, `inputs[]` — fully auditable. |
| **Standardized gate protocol** | What's shown at each gate, what response unlocks the next step, all documented. |
| **`STATUS.json` schema** | A minimal, stable schema for tracking pipeline state. |
| **Project-agnostic agents** | Paths and project details come from config, so the framework drops into any Playwright project. |
| **Worked end-to-end demo** | A committed run against the demo app, with every artifact preserved. |
| **CI** | GitHub Actions runs the demo tests on every push. |

## Repo layout

```
qa-pipeline/
├── apps/
│   └── demo-app/              # Next.js 14 app — the system under test
├── e2e/                       # Playwright suite + the agent framework
│   ├── .claude/
│   │   ├── skills/
│   │   │   ├── QA-START.md
│   │   │   ├── TEST_CASE_STANDARD.md
│   │   │   ├── BUG_REPORT_TEMPLATE.md
│   │   │   └── agents/
│   │   │       ├── ORCHESTRATOR.md
│   │   │       ├── INSPECTOR.md
│   │   │       ├── SELECTOR-GATHERER.md
│   │   │       ├── ARCHITECT.md
│   │   │       ├── ENGINEER.md
│   │   │       ├── SENTINEL.md
│   │   │       ├── HEALER.md
│   │   │       └── SCRIBE.md
│   │   ├── council.config.json
│   │   └── artifacts/         # Per-run artifacts (demo run committed)
│   ├── tests/                 # Spec files (organized by feature)
│   ├── page-objects/          # Page Object Model classes
│   ├── fixtures/              # Playwright fixtures
│   ├── utils/                 # Shared utilities
│   └── bug_reports/           # Per-run bug reports
├── docs/
│   ├── getting-started.md
│   ├── how-it-works.md
│   ├── agent-reference.md
│   └── design-decisions.md
└── .github/workflows/         # CI: lint, typecheck, e2e
```

## Quick start

```bash
# Install
pnpm install
pnpm e2e:install            # Playwright browsers

# Run the demo app
pnpm dev                    # http://localhost:3000

# Run the e2e suite against the running app
pnpm e2e

# Run a single agent (manual mode)
# Open Claude / Cursor / Copilot in the repo and say:
#   "Follow e2e/.claude/skills/agents/INSPECTOR.md
#    Input: <commit-sha or branch> standard"
```

See **[docs/getting-started.md](docs/getting-started.md)** for the full walkthrough, including the worked demo run.

## Worked demo run

A complete pipeline run is preserved in the repo as a portfolio exhibit:

- **Artifacts:** [`e2e/.claude/artifacts/demo-001/`](e2e/.claude/artifacts/demo-001/)
  - `STATUS.json`, `INSPECTOR-REPORT.md`, `TEST-PLAN.md`, `MANUAL-TEST-CHECKLIST.md`, `DESCRIPTIONS.md`
- **Bug reports:** [`e2e/bug_reports/demo-001/`](e2e/bug_reports/demo-001/)
  - One confirmed defect HEALER surfaced (`BUG-1-delete-without-confirmation.md`) + `SUMMARY.md`
- **Generated code:** [`e2e/tests/`](e2e/tests/) and [`e2e/page-objects/`](e2e/page-objects/)

Open them in order to see what each agent produced.

## Status

- ✅ Stage 1 — Monorepo scaffold + Next.js demo
- ✅ Stage 2 — Agent framework: seven agents, shared config, gate protocol
- ✅ Stage 3 — Worked demo run + docs + CI
- ⏳ Stage 4 — Presentation PDF

## License

MIT — see [LICENSE](LICENSE).
