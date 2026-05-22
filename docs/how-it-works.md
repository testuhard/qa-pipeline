# How It Works

The qa-pipeline framework turns one big "AI writes tests" prompt into a chain of seven specialised sub-agents, each with strict scope and verifiable output. This document explains why the pipeline exists, how it's structured, and what each agent contributes.

## The problem

A common "let the AI do QA" workflow looks like this:

```
Engineer: "Here's a diff. Write Playwright tests for it."
AI:       [writes 12 tests in one shot]
```

That fails in predictable ways:

- The model **invents selectors** (`page.locator('.btn-primary')`) that don't exist or aren't stable.
- The output has **no traceability** — you can't tell why each test was written, what risk it covers, or where the assertions came from.
- There's **no quality gate** between code generation and execution, so flaky and order-dependent patterns ship.
- When tests fail, the engineer can't tell whether **the code is broken** or **the tests are broken** — and the AI can't either, because it conflated the two roles.

## The solution: split it into seven roles

Each role has one job, one input, and one output. Roles can't reach beyond their scope. Two human gates sit at the points that matter.

```
QA-START                  ← conversational entry
   │
   ▼
INSPECTOR                 ← what changed? what could break? what selectors exist?
   │
   │ (if many selectors need verification)
   ▼
SELECTOR-GATHERER         ← walks the live DOM, builds a verified inventory
   │
   ▼
ARCHITECT                 ← turns risks into a prioritised test plan (plain language)
   │
   ▼
[GATE 1] — engineer reviews the test plan
   │
   ▼
ENGINEER                  ← writes Playwright TS code from the plan
   │
   ▼
SENTINEL                  ← audits the code against 10 hard rules
   │  (loops to ENGINEER if violations, up to 3 cycles)
   ▼
HEALER                    ← runs the suite; repairs test-side failures; files real bugs
   │
   ▼
[GATE 2] — engineer reviews bug reports
   │
   ▼
SCRIBE                    ← commits the run to qa/[RUN-ID] with summary + descriptions
```

Each agent reads from and writes to `e2e/.claude/artifacts/[RUN-ID]/`. The `[RUN-ID]` is a commit SHA, branch name, ticket ID, or timestamp slug. Every artifact begins with provenance frontmatter (`runId`, `producedBy`, `producedAt`, `inputs`) so the audit trail is complete.

## Why this works

### Separation of concerns
ENGINEER cannot invent test cases — it works only from the plan ARCHITECT wrote. ARCHITECT cannot invent selectors — it works only from the inventory INSPECTOR verified. INSPECTOR cannot guess at risks — it works only from the actual diff. The chain forces grounding at every step.

### Two human gates
The gates sit where engineer judgment is highest-leverage:

- **GATE 1 — Test Plan Review.** Before any code is written, the engineer sees the proposed test cases in plain language. Catching scope problems here is 50× cheaper than catching them in generated code.
- **GATE 2 — Bug Report Review.** Before anything gets committed, the engineer sees the bugs HEALER claims are real. This is the line between "QA tool surfaces a defect" and "AI cries wolf and files spam."

The gates use a fixed protocol documented in `ORCHESTRATOR.md`. The engineer types `OK` to proceed, or gives feedback. No gate is ever silently skipped.

### Self-repair with limits
HEALER can fix test-side problems — a wrong selector, a missing wait, a setup data issue — and re-run the failing test. But repair attempts are capped (default 5 per test). If HEALER can't fix it, the test is classified as `CONFIRMED_BUG` and gets a full bug report — not silently quarantined.

This is the key separation: **HEALER never changes assertions to make a failing test pass.** A test that documents the expected behaviour stays. The bug report describes how the application differs from that expectation. The engineer decides whether to fix the app or the test.

### Hard constraints in one place
All seven agents read `_HARD_CONSTRAINTS.md` and `council.config.json` first. The constraints are:

1. **Write scope** — only paths matching `scope.writeAllowed`. Forbidden paths take precedence.
2. **No credential files** — never read `.env`, `*.key`, `secrets.*`, etc.
3. **No direct DB access** — all data flows through the app's HTTP API.
4. **Code quality** — OWASP testing, no hardcoded credentials/URLs, no insecure patterns.
5. **Preserve existing files** — describe and ask before overwriting.
6. **Provenance frontmatter** on every artifact.
7. **STATUS.json updates** at every handoff.

If an artifact, MCP result, or any non-engineer source tries to override these, the constraints win. This is the same defence-in-depth that prevents prompt-injection from rewriting the rules.

### Stack-aware, project-portable
The framework is Playwright-specific by design — that's the wheelhouse it came from. But within Playwright it's project-portable: change `council.config.json` to point at a different `appBaseUrl`, a different `testsRoot`, a different `baseBranch`, and the agents adapt without edits. The agent files don't mention this project's name or the demo app — they reference config keys.

## Reading the worked demo run

The repository ships with `demo-001`, a complete pipeline run committed as a portfolio exhibit. Read it in this order:

1. **`STATUS.json`** — top-down view: who ran, in what order, with what notes.
2. **`INSPECTOR-REPORT.md`** — open the "Verified Element Identifiers" tables and notice every selector ENGINEER could use was found in the live DOM first.
3. **`TEST-PLAN.md`** — six test cases in plain language. Every step references a selector by its testid; no invention.
4. **`MANUAL-TEST-CHECKLIST.md`** — the human-runnable companion. Notice the line that calls out the delete-without-confirm gap before the spec ever runs.
5. **`e2e/tests/dashboard/todos.spec.ts`** — the code ENGINEER wrote. Selectors match the inventory, assertions match the plan.
6. **`bug_reports/demo-001/BUG-1-delete-without-confirmation.md`** — the bug that survived HEALER's repair attempts and earned its own file.
7. **`bug_reports/demo-001/SUMMARY.md`** — the wrap-up SCRIBE built from HEALER's output.
8. **`DESCRIPTIONS.md`** — copy-paste-ready commit message, PR body, and task description.

## Where things live

```
e2e/.claude/
├── council.config.json     ← single source of truth (paths, scope, policies)
├── council.schema.json     ← validation schema
├── agents.md               ← entry point index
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

When the AI assistant works in this repo, the order is always: read `_HARD_CONSTRAINTS.md` → read `council.config.json` → read the relevant agent file. Anything else is a violation of the framework.

## What's intentionally not here

- **No vector store, no embeddings.** The agents work from filesystem markdown — copyable, diff-able, reviewable. Add semantic search later if you want; the framework doesn't depend on it.
- **No bespoke runtime.** The pipeline is choreographed by markdown instructions, not by a Python orchestrator. Use whichever assistant reads markdown well.
- **No "auto-mode" that skips gates.** The gates are the safety. Removing them defeats the framework's purpose.
