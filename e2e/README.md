# e2e

Playwright end-to-end suite for the `demo-app`, plus the `qa-pipeline` agent framework.

## Two parts in one package

### 1. Playwright suite — what's actually executed

```
e2e/
├── tests/                  # spec files, organized by feature
│   ├── auth/
│   ├── dashboard/
│   └── todos/
├── page-objects/           # Page Object Model classes (one per page)
├── fixtures/               # custom Playwright fixtures
│   └── authenticated-page.ts   # the mandatory import path for every spec
├── utils/                  # shared helpers
├── bug_reports/            # produced by HEALER, organized by RUN-ID
└── playwright.config.ts
```

### 2. Agent framework — what writes the suite

```
e2e/.claude/
├── council.config.json     # central source of truth for paths, scope, policies
├── council.schema.json     # JSON Schema for the config
├── agents.md               # index of every skill and agent
└── skills/
    ├── _HARD_CONSTRAINTS.md
    ├── QA-START.md
    ├── TEST_CASE_STANDARD.md
    ├── BUG_REPORT_TEMPLATE.md
    └── agents/
        ├── ORCHESTRATOR.md
        ├── INSPECTOR.md
        ├── SELECTOR-GATHERER.md
        ├── ARCHITECT.md
        ├── ENGINEER.md
        ├── SENTINEL.md
        ├── HEALER.md
        └── SCRIBE.md
```

See `e2e/.claude/agents.md` for the index and `../docs/how-it-works.md` for the full explanation.

## Running

```bash
# from repo root
pnpm e2e:install     # install Chromium
pnpm e2e             # run the full suite
pnpm e2e:ui          # interactive UI
pnpm e2e:smoke       # @smoke-tagged only
pnpm e2e:headed      # see the browser
pnpm e2e:report      # open the last HTML report
```

## How specs are wired

Every spec imports from `fixtures/authenticated-page`, **never** from `@playwright/test` directly:

```ts
import { test, expect } from '../../fixtures/authenticated-page';
```

The fixture resets the demo app's in-memory store, signs in as the demo user, and hands the spec an authenticated `Page`.

The `playwright.config.ts` reads `appBaseUrl` and the project name from `.claude/council.config.json`, so a single config governs both the framework and the test runner.

## CI

GitHub Actions runs the suite on every push to `main` and every pull request — see `.github/workflows/`.
