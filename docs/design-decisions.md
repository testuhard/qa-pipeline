# Design Decisions

This document explains the key design choices in `qa-pipeline` and the problem each one solves.

## 1. Config-driven scope

**Problem.** Agents need hard limits on where they may read and write. Repeating those limits as text in every agent file turns one path change into eight edits, and the copies drift apart.

**Decision.** A single `council.config.json` declares paths, scope, policies, and pipeline behaviour. Agents reference config keys (`[testsRoot]`, `scope.writeAllowed`, `pipeline.engineerSentinelMaxLoops`). Move the suite, rename a directory, change the base branch — one file edit, every agent honours it.

## 2. Provenance frontmatter on every artifact

**Problem.** When artifacts from several runs share a directory, it's easy to lose track of which run produced which file, or to mix them up by accident.

**Decision.** Every artifact begins with YAML frontmatter:

```yaml
---
runId: demo-001
producedBy: ARCHITECT
producedAt: 2026-05-22T14:15:00Z
inputs:
  - e2e/.claude/artifacts/demo-001/INSPECTOR-REPORT.md
mode: standard
---
```

The entire pipeline is auditable. You can trace any conclusion back to its source artifact and confirm the chain.

## 3. Shared `_HARD_CONSTRAINTS.md`

**Problem.** Every agent must follow the same hard constraints. Pasting the same block into each agent file invites drift: one copy gets a tweak the others don't.

**Decision.** Constraints live in one file. Every agent's first instruction is "read `_HARD_CONSTRAINTS.md` and `council.config.json`." A constraint change is one edit, not eight.

## 4. Standardised gate protocol

**Problem.** "Ask the QA engineer to approve the test plan" leaves too much open: what exactly is shown, what counts as approval, and where the decision is recorded.

**Decision.** ORCHESTRATOR documents the gate protocol once: the exact prompt to display, the response (`OK`) that unlocks the next step, and the STATUS.json update that records the decision and timestamp. Every gate looks and feels the same.

## 5. `STATUS.json` schema

**Problem.** Without an explicit state file, the only way to know where a run stands is to read its artifacts in order.

**Decision.** A documented JSON schema for `STATUS.json` exposes the pipeline state to any consumer (engineer, dashboard, CI script). Each agent updates it at handoff. You can answer "where is run X?" with a one-line cat.

## 6. Project-agnostic agents

**Problem.** An agent framework is only reusable if nothing in the agent files assumes a particular project's repo names, ticket prefixes, URLs, UI library or test-management tool.

**Decision.** Agents reference config keys for paths and project info; the only Playwright-specific patterns are the ones every Playwright suite uses (`getByTestId`, fixtures, etc.). Drop the framework into any Playwright project, point the config at it, and go.

## 7. No `test.only` in committed code

**Problem.** The most common accidental commit in test code is a `.only` left in while debugging: the suite silently runs one test instead of the whole file.

**Decision.** SENTINEL's Rule 10 blocks `test.skip()` and `test.fixme()` without an inline justification, and always blocks `test.only()`.

## 8. A worked end-to-end demo in the repo

**Problem.** A framework like this is hard to evaluate without running it against a codebase yourself.

**Decision.** The repo ships with `demo-001` — a complete pipeline run preserved in `e2e/.claude/artifacts/demo-001/` and `e2e/bug_reports/demo-001/`. Anyone who clones the repo can read every artifact the pipeline produces, in the right order, against a real (if small) Next.js demo app. No setup required.

## 9. CI on every push

**Problem.** Tests that only run on one machine prove very little.

**Decision.** GitHub Actions (`.github/workflows/ci.yml`, `e2e.yml`) runs typecheck, build, and the full Playwright suite on every push. Failed runs upload the HTML report and traces as artifacts.

## 10. Self-contained auth fixture

**Problem.** A login fixture that depends on an external identity provider means nobody can run the suite without that infrastructure.

**Decision.** The `authenticated-page.ts` fixture resets the demo app's in-memory store, then logs in through the app's own login endpoint. The suite runs anywhere with no external services. In another project, you swap in that project's auth fixture.

---

## Intentional design choices

These are deliberate:

- **Seven-agent pipeline.** Each role has one job and a verifiable output.
- **Two human gates.** Removing them would defeat the purpose.
- **Plain markdown skill files.** No bespoke runtime, no DSL — copyable, diff-able, reviewable.
- **Self-repair with caps.** HEALER's loop limit (5 attempts) and ENGINEER↔SENTINEL loop limit (3 cycles) prevent runaway retries.
- **Hard separation of "test failed because the test is broken" vs "test failed because the app is broken."** This is the framework's most valuable property.
