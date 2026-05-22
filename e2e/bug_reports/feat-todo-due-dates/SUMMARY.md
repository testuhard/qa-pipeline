---
runId: feat-todo-due-dates
producedBy: SCRIBE
producedAt: 2026-05-22T00:12:00.000Z
inputs:
  - e2e/bug_reports/feat-todo-due-dates/BUG-1-overdue-badge-shows-on-completed-todo.md
  - e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md
---

# Bug Report Summary — feat-todo-due-dates

## Results

Total tests run: 9
Pass: 8 | Repaired: 0 | Fail/Blocked: 1 | Confirmed bugs: 1

## Confirmed bugs

| # | File | Title | Severity | Priority |
|---|---|---|---|---|
| 1 | BUG-1-overdue-badge-shows-on-completed-todo.md | Overdue badge displays on completed todos with a past due date | Medium | P2 |

## Test files written

- `e2e/tests/dashboard/due-dates.spec.ts` — 9 test cases (TC-7 through TC-15)

## Pipeline artifacts

- `e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md` — diff analysis, risk flags, verified selectors
- `e2e/.claude/artifacts/feat-todo-due-dates/TEST-PLAN.md` — 9 test cases with full steps and expected results
- `e2e/.claude/artifacts/feat-todo-due-dates/MANUAL-TEST-CHECKLIST.md` — manual sign-off checklist (15 items)
- `e2e/.claude/artifacts/feat-todo-due-dates/DESCRIPTIONS.md` — commit message, PR description, task description

## Next action for engineer

1. Review `BUG-1-overdue-badge-shows-on-completed-todo.md` and file in tracker.
2. Fix `apps/demo-app/src/app/dashboard/dashboard.tsx` line 175:
   - Current:  `const isOverdue = !!t.dueDate && t.dueDate < today;`
   - Fixed:    `const isOverdue = !t.done && !!t.dueDate && t.dueDate < today;`
3. Re-run `pnpm --filter e2e test` — all 9 tests should pass after the fix.
4. Replace `[C]` placeholder tracker IDs in `due-dates.spec.ts` with real IDs.
5. Merge branch `qa/feat-todo-due-dates` after review.
