---
runId: feat-todo-due-dates
producedBy: SCRIBE
producedAt: 2026-05-22T00:12:00.000Z
inputs:
  - e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md
  - e2e/.claude/artifacts/feat-todo-due-dates/TEST-PLAN.md
  - e2e/bug_reports/feat-todo-due-dates/BUG-1-overdue-badge-shows-on-completed-todo.md
---

# Descriptions — feat-todo-due-dates

## Commit message

qa(due-dates): add automated tests for optional todo due date feature

- 9 Playwright tests across 2 describe blocks (TC-7 through TC-15)
- Covers Overdue badge display, date label persistence, input clear-on-save,
  and POST/PATCH API validation for dueDate format
- 8 tests pass; TC-12 confirms BUG-2026-05-22-1 (Overdue badge on done todos)
- Manual test checklist produced for pre-automation sign-off

## PR description

**Title:** qa(due-dates): automated tests for optional todo due date feature

### Summary
- Adds `e2e/tests/dashboard/due-dates.spec.ts` — 9 test cases (2 P0 smoke, 7 P1 regression/API)
- Covers the happy path (date label shown, badge on open overdue todos, no badge on future dates),
  input state reset after add, and `dueDate` format validation on both POST and PATCH API routes
- TC-12 intentionally fails on `feat/todo-due-dates` — it proves BUG-2026-05-22-1:
  the "Overdue" badge renders on completed todos because `isOverdue` is missing `!t.done`
- INSPECTOR-REPORT, TEST-PLAN, and MANUAL-TEST-CHECKLIST produced for full audit trail

### Test plan
- 8/9 tests pass against the feature branch running locally
- TC-12 (`should NOT show Overdue badge on completed todo`) fails as expected — confirms the bug
- Manual checklist at `e2e/.claude/artifacts/feat-todo-due-dates/MANUAL-TEST-CHECKLIST.md`
- Full trace and screenshot artifact retained for TC-12 failure

## Task description

**QA run: feat/todo-due-dates — optional due date on todos**

PR #1 adds an optional due date to todos: a date picker in the add form, a "Due YYYY-MM-DD"
label per row, and a red "Overdue" badge when the due date is past. The QA pipeline analysed
the diff, identified a medium-severity defect in the Overdue badge logic, produced a 9-case
automated test suite to cover the feature, and filed a formal bug report.

**Deliverables:**
- `e2e/tests/dashboard/due-dates.spec.ts` — 9 automated Playwright tests
- `e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md` — diff analysis and risk flags
- `e2e/.claude/artifacts/feat-todo-due-dates/TEST-PLAN.md` — prioritised test cases
- `e2e/.claude/artifacts/feat-todo-due-dates/MANUAL-TEST-CHECKLIST.md` — manual sign-off checklist
- `e2e/bug_reports/feat-todo-due-dates/BUG-1-overdue-badge-shows-on-completed-todo.md` — confirmed defect
- `e2e/bug_reports/feat-todo-due-dates/SUMMARY.md` — run summary
