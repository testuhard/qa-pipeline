# qa-pipeline — Agents & Skills Index

This is the entry point for any AI assistant (Claude Code, Cursor, Copilot) working inside `e2e/`. It indexes every skill and agent and tells you what file to read for each task.

**Before doing anything else**, every agent reads:
1. `e2e/.claude/skills/_HARD_CONSTRAINTS.md` — the rules nothing can override.
2. `e2e/.claude/council.config.json` — the central source of truth for paths and policies.

---

## Skills

Conversational entry points and shared standards. Use these to learn the conventions.

### QA-START
**File**: `e2e/.claude/skills/QA-START.md`
**Purpose**: Conversational entry point for any QA task. Asks up to three short questions, then routes to INSPECTOR.
**Trigger phrases**: `let's test ...`, `help me test ...`, `what should I test for ...`, `test this PR`, `test this branch`, `QA ...`

### TEST_CASE_STANDARD
**File**: `e2e/.claude/skills/TEST_CASE_STANDARD.md`
**Purpose**: Playwright TypeScript test writing standard. The spec / page object conventions that ENGINEER follows and SENTINEL audits against.

### BUG_REPORT_TEMPLATE
**File**: `e2e/.claude/skills/BUG_REPORT_TEMPLATE.md`
**Purpose**: Standardised bug report format. HEALER writes one of these for every confirmed bug.

---

## Agents

Each agent has a single responsibility and produces structured artifacts the next agent reads.

### ORCHESTRATOR
**File**: `e2e/.claude/skills/agents/ORCHESTRATOR.md`
**Role**: Pipeline coordinator. Routes tasks, tracks `STATUS.json`, enforces both human gates.
**Input**: Commit SHA / branch / pasted diff + optional mode.
**Output**: Coordinates the full pipeline; writes `STATUS.json`.

### INSPECTOR
**File**: `e2e/.claude/skills/agents/INSPECTOR.md`
**Role**: Code investigation and risk analysis.
**Input**: Commit SHA, branch name, or pasted diff.
**Output**: `[artifactsRoot]/[RUN-ID]/INSPECTOR-REPORT.md`.
**Purpose**: Analyses the diff, lists what could break, inventories existing page objects, verifies elements, recommends test scope.

### SELECTOR-GATHERER
**File**: `e2e/.claude/skills/agents/SELECTOR-GATHERER.md`
**Role**: Interactive element inspector.
**Input**: Page URL(s) + feature description + RUN-ID.
**Output**: `[artifactsRoot]/[RUN-ID]/ELEMENT-INVENTORY.md`.
**Purpose**: Invoked by INSPECTOR when many elements need verification. Walks the live DOM and produces a verified selector inventory.

### ARCHITECT
**File**: `e2e/.claude/skills/agents/ARCHITECT.md`
**Role**: Test plan design.
**Input**: `INSPECTOR-REPORT.md`.
**Output**: `TEST-PLAN.md` and `MANUAL-TEST-CHECKLIST.md`.
**Purpose**: Translates risks into prioritised test cases (P0–P3) with steps, preconditions, and expected results — in plain language, never code.

### ENGINEER
**File**: `e2e/.claude/skills/agents/ENGINEER.md`
**Role**: Test code implementation.
**Input**: `TEST-PLAN.md` + `INSPECTOR-REPORT.md` + (if present) `ELEMENT-INVENTORY.md`.
**Output**: `.spec.ts` files under `[testsRoot]/` and `.page.ts` files under `[pageObjectsRoot]/`.
**Purpose**: Implements the test plan as runnable Playwright code following `TEST_CASE_STANDARD`.

### SENTINEL
**File**: `e2e/.claude/skills/agents/SENTINEL.md`
**Role**: Code quality audit.
**Input**: List of spec file and page object paths written by ENGINEER (or edited by HEALER).
**Output**: PASS or FAIL with violation list.
**Purpose**: Validates code against 10 quality rules before any test runs. Loops with ENGINEER up to `pipeline.engineerSentinelMaxLoops` times.

### HEALER
**File**: `e2e/.claude/skills/agents/HEALER.md`
**Role**: Test execution and self-repair.
**Input**: SENTINEL-approved spec paths + RUN-ID.
**Output**: Test results + `[bugReportsRoot]/[RUN-ID]/BUG-*.md`.
**Purpose**: Runs the suite, diagnoses failures, attempts test-side fixes up to `pipeline.healerRepairAttempts` times, and files bug reports for confirmed product defects.

### SCRIBE
**File**: `e2e/.claude/skills/agents/SCRIBE.md`
**Role**: Documentation and git.
**Input**: RUN-ID + HEALER results.
**Output**: `[bugReportsRoot]/[RUN-ID]/SUMMARY.md` + `DESCRIPTIONS.md` + git branch `qa/[RUN-ID]`.
**Purpose**: Verifies bug reports, drafts commit/PR/task descriptions, commits run outputs to a dedicated branch.

---

## Pipeline flow

```
QA-START (conversation)
    │
    ▼
INSPECTOR ── (if elements unverified) ──► SELECTOR-GATHERER
    │
    ▼
ARCHITECT
    │
    ▼
[GATE 1] ─── human reviews TEST-PLAN.md
    │
    ▼
ENGINEER ◄────┐
    │         │ loop up to engineerSentinelMaxLoops
    ▼         │
SENTINEL ─────┘
    │
    ▼
HEALER
    │
    ▼
[GATE 2] ─── human reviews bug reports
    │
    ▼
SCRIBE
```

## Hard constraints (every agent)

These come from `_HARD_CONSTRAINTS.md`. Summary:

1. Write only to `scope.writeAllowed` paths.
2. Never read files matching `scope.readForbidden`.
3. No direct database access.
4. Generated code follows QA best practices, OWASP, no hardcoded credentials/URLs.
5. Never overwrite existing files without engineer approval.
6. Every artifact begins with provenance frontmatter (`runId`, `producedBy`, `producedAt`, `inputs`).
7. Update `STATUS.json` at each handoff.

## Artifact paths

All paths come from `council.config.json`. Default layout:

```
e2e/.claude/
    artifacts/
        [RUN-ID]/
            STATUS.json
            INSPECTOR-REPORT.md
            ELEMENT-INVENTORY.md   (if SELECTOR-GATHERER ran)
            TEST-PLAN.md
            MANUAL-TEST-CHECKLIST.md
            DESCRIPTIONS.md
e2e/bug_reports/
    [RUN-ID]/
        BUG-1-[slug].md
        BUG-2-[slug].md
        SUMMARY.md
```

## Configuration

- `e2e/.claude/council.config.json` — central config (paths, policies, pipeline behaviour).
- `e2e/.claude/council.schema.json` — JSON Schema for validation.

