---
runId: feat-todo-due-dates
producedBy: ARCHITECT
producedAt: 2026-05-22T00:02:00.000Z
inputs:
  - e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md
mode: standard
---

# Manual Test Checklist — feat-todo-due-dates

**Feature**: Optional due date on todos — date picker in add form, due-date label and Overdue badge per row
**Tester**: _________________
**Date**: _________________
**Environment**: ☐ Local  ☐ Staging  ☐ Production
**Branch**: feat/todo-due-dates

---

## Positive cases

* [ ] Go to `/dashboard` → find seed todo "Approve the test plan at GATE 1" (t_2, open, past due) → row shows red "Overdue" badge and "Due 2026-01-18" label
* [ ] Add a todo with text "Future task" and due date `2099-12-31` → row appears showing "Due 2099-12-31" with NO Overdue badge
* [ ] Add a todo with a due date, submit → due date input clears to empty after save; text input also clears
* [ ] Add a todo with text only (no due date) → row appears with no date label and no Overdue badge
* [ ] Add a todo with a past due date (e.g. `2020-01-01`) → row shows "Overdue" badge in red AND the "Due 2020-01-01" label
* [ ] Toggle an open todo that has a past due date to done → Overdue badge disappears from the row **[expected to fail on this branch — confirms bug]**
* [ ] Via API: `POST /api/todos` with `{ "text": "...", "dueDate": "2026-12-31" }` → 201 response, `todo.dueDate` equals `"2026-12-31"` in the response body

## Negative cases

* [ ] Add a todo with no text but a due date set → inline error "Todo text is required" appears; no row added; due date input retains its value
* [ ] Via API: `POST /api/todos` with `{ "text": "test", "dueDate": "not-a-date" }` → 400 response with `error: "dueDate must be YYYY-MM-DD"`
* [ ] Via API: `POST /api/todos` with `{ "text": "test", "dueDate": "20261201" }` (no hyphens) → 400 response with `error: "dueDate must be YYYY-MM-DD"`
* [ ] Via API: `PATCH /api/todos/t_2` with `{ "dueDate": "badformat" }` → 400 response with `error: "dueDate must be YYYY-MM-DD"`
* [ ] Via API: `POST /api/todos` without `dueDate` field → 201 success; `todo.dueDate` is absent or undefined in response

## Edge cases

* [ ] Seed todo "Review the qa-pipeline INSPECTOR report" (t_1) is marked done AND has a past due date (`2026-01-20`) → **NO Overdue badge should appear** — if it does, this confirms the bug: `isOverdue` is missing `!t.done` check
* [ ] Add a todo with today's exact date as due date → due date label shows today's date; no Overdue badge (today is not overdue, only strictly past dates are)
* [ ] Reload the page after adding a todo with a due date → due date label and Overdue badge (if applicable) persist correctly after server re-render
* [ ] Add multiple todos, some with past dates, some future, some none → each row independently shows correct badge state
* [ ] Via API: `POST /api/todos` with `{ "text": "t", "dueDate": "2026-02-30" }` (invalid calendar date, passes regex) → currently accepted — note this as an unvalidated edge case

---

## Known defect to verify

| Step | Expected | Actual on this branch |
|---|---|---|
| View `t_1` (done, `dueDate: 2026-01-20`) on dashboard | No Overdue badge | **Red "Overdue" badge visible** — BUG confirmed |
| Toggle any open todo with past due date to done | Overdue badge disappears | **Badge stays visible** — same root cause |

Root cause: `dashboard.tsx` line 175 — `const isOverdue = !!t.dueDate && t.dueDate < today;` is missing `&& !t.done`.
Fix: `const isOverdue = !t.done && !!t.dueDate && t.dueDate < today;`
