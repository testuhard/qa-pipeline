# Agent Reference

Quick reference for each agent — purpose, inputs, outputs, file path. For full details, open the agent file itself.

## ORCHESTRATOR

**File:** `e2e/.claude/skills/agents/ORCHESTRATOR.md`
**Role:** Pipeline coordinator.
**Input:** Commit SHA / branch / pasted diff + optional mode.
**Output:** `STATUS.json` (continuously updated).

Routes work to the right agent, tracks STATUS, enforces both human gates. Never writes test code itself. Caps the ENGINEER↔SENTINEL loop at `pipeline.engineerSentinelMaxLoops`.

## INSPECTOR

**File:** `e2e/.claude/skills/agents/INSPECTOR.md`
**Role:** Code investigation and risk analysis.
**Input:** Commit SHA, branch name, or pasted diff.
**Output:** `[artifactsRoot]/[RUN-ID]/INSPECTOR-REPORT.md`.

Reads the diff, writes a plain-language summary, assigns risk flags (`[HIGH]`/`[MEDIUM]`/`[LOW]` plus `[AUTH]`/`[PAYMENT]`/`[DATA-MUTATION]`/`[CROSS-FEATURE]`), inventories existing page objects, verifies selectors in the live app, and recommends a prioritised test scope. Contains its own human gate at Step 7.

## SELECTOR-GATHERER

**File:** `e2e/.claude/skills/agents/SELECTOR-GATHERER.md`
**Role:** Interactive element inspector.
**Input:** Page URL(s) + feature description + RUN-ID.
**Output:** `[artifactsRoot]/[RUN-ID]/ELEMENT-INVENTORY.md`.

Invoked when many selectors need verification. Walks the live DOM, picks the highest-priority selector for each interactive element (`getByTestId` > `getByRole` > `getByLabel` > `getByText` > `getByPlaceholder` > CSS), verifies uniqueness, and produces a per-page table.

## ARCHITECT

**File:** `e2e/.claude/skills/agents/ARCHITECT.md`
**Role:** Test plan design.
**Input:** `INSPECTOR-REPORT.md` (+ `ELEMENT-INVENTORY.md` if present).
**Output:** `TEST-PLAN.md` and `MANUAL-TEST-CHECKLIST.md`.

Translates INSPECTOR's risks into a prioritised set of test cases (P0/P1/P2/P3) with steps, preconditions, and expected results — in plain language only. Always produces a manual checklist as a companion to the automated plan. Hands off to GATE 1.

## ENGINEER

**File:** `e2e/.claude/skills/agents/ENGINEER.md`
**Role:** Test code implementer.
**Input:** `TEST-PLAN.md` + INSPECTOR report + ELEMENT-INVENTORY if present.
**Output:** `.spec.ts` files under `[testsRoot]/`, `.page.ts` files under `[pageObjectsRoot]/`.

Writes Playwright TypeScript code that matches the plan one-to-one. Uses only the selectors INSPECTOR/SELECTOR-GATHERER verified. Imports `test` and `expect` from the project fixture, never from `@playwright/test`. Must pass SENTINEL on the first attempt.

## SENTINEL

**File:** `e2e/.claude/skills/agents/SENTINEL.md`
**Role:** Code quality audit.
**Input:** List of file paths from ENGINEER (or HEALER).
**Output:** PASS or FAIL with violation list.

Walks 10 hard rules against every file. Never runs tests, never fixes code, never auto-passes a "small" violation. Loops with ENGINEER up to `engineerSentinelMaxLoops` times. The rules:

1. Imports from project fixture, not `@playwright/test`.
2. No CSS class selectors in new code.
3. `await` on every async call.
4. At least one `expect()` per test.
5. No hardcoded URLs / credentials / env strings.
6. `retries: 0` when state is mutated.
7. No order-dependent tests.
8. Existing files preserved.
9. Selectors only from the verified inventory (when one exists).
10. No `test.only` / unjustified `test.skip`.

## HEALER

**File:** `e2e/.claude/skills/agents/HEALER.md`
**Role:** Test execution and self-repair.
**Input:** SENTINEL-approved spec paths + RUN-ID.
**Output:** Test results + `[bugReportsRoot]/[RUN-ID]/BUG-*.md`.

Runs the suite. For each failure, classifies it (`SELECTOR_STALE` / `TIMING` / `FLOW_INCORRECT` / `DATA_MISSING` / `REAL_BUG` / `ENVIRONMENT`). Attempts test-side repair up to `healerRepairAttempts` times. Tests that can't be repaired are re-run as-is — if they still fail, they become `CONFIRMED_BUG` and earn a full bug report; if they unexpectedly pass, they're `FLAKY` (noted, not filed).

Hard rule: HEALER never changes assertions to make a failing test pass. The test reflects the plan; the bug reflects the gap between plan and behaviour.

## SCRIBE

**File:** `e2e/.claude/skills/agents/SCRIBE.md`
**Role:** Documentation and git.
**Input:** RUN-ID + HEALER results.
**Output:** `SUMMARY.md` + `DESCRIPTIONS.md` + git branch `qa/[RUN-ID]`.

Verifies every bug report follows `BUG_REPORT_TEMPLATE`, fills any blank fields from HEALER's results, drafts commit / PR / task descriptions, and commits the run to a dedicated branch (never to `baseBranch`). Stages files explicitly — never `git add .`.

## QA-START (skill, not an agent)

**File:** `e2e/.claude/skills/QA-START.md`
**Role:** Conversational entry point.

Recognises trigger phrases ("let's test ...", "QA ...", etc.), asks at most three short questions to nail down the scope and mode, then hands off to INSPECTOR via ORCHESTRATOR.

## Standards (shared skills)

- **`TEST_CASE_STANDARD.md`** — the spec / page object conventions ENGINEER follows.
- **`BUG_REPORT_TEMPLATE.md`** — the format every bug uses.
- **`_HARD_CONSTRAINTS.md`** — the rules every agent must enforce.
