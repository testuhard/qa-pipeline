---
runId: feat-todo-due-dates
producedBy: HEALER
producedAt: 2026-05-22T00:10:00.000Z
inputs:
  - e2e/tests/dashboard/due-dates.spec.ts
---

ID:       BUG-2026-05-22-1
TITLE:    Overdue badge displays on completed todos with a past due date
SEVERITY: Medium
PRIORITY: P2
STATUS:   New

ENVIRONMENT:
  App:      demo-app
  URL:      http://localhost:3000/dashboard
  Browser:  Chromium (Playwright)
  Run ID:   feat-todo-due-dates
  User:     demo@qa-pipeline.dev

HOW TO REPRODUCE:
  1. Log in as demo@qa-pipeline.dev / pipeline123
  2. Navigate to /dashboard
  3. Locate seed todo "Review the qa-pipeline INSPECTOR report" (t_1)
  4. Observe: todo row has data-state="done" (checkbox ticked, text struck through)
  5. Observe: a red "Overdue" badge is still visible on the same row

  To reproduce via toggle:
  1. Add a new todo with a past due date (e.g. 2020-01-01)
  2. Click the checkbox to mark it done
  3. Observe: the "Overdue" badge remains visible after completion

EXPECTED RESULT:
  The "Overdue" badge must NOT appear on a completed todo. A todo that is
  marked done is finished — showing it as overdue is misleading and confusing
  to the user regardless of the original due date.

ACTUAL RESULT:
  getByTestId('todo-overdue-t_1') is attached and visible:
    <span class="badge badge-overdue" data-testid="todo-overdue-t_1">Overdue</span>
  Seed todo t_1 (done: true, dueDate: '2026-01-20') shows the red Overdue badge
  on every page load.

CODE REFERENCE:
  Spec:        e2e/tests/dashboard/due-dates.spec.ts
  Page Object: DashboardPage (todoItem method)
  Line:        99 (failing assertion)

  Root cause — apps/demo-app/src/app/dashboard/dashboard.tsx, line 175:
    CURRENT:  const isOverdue = !!t.dueDate && t.dueDate < today;
    FIX:      const isOverdue = !t.done && !!t.dueDate && t.dueDate < today;

CONSOLE ERRORS:
  None

NETWORK ERRORS:
  None

ARTIFACTS:
  Screenshot:  test-results/dashboard-due-dates-Dashbo-5301d-odo-with-a-past-due-date-C--chromium/test-failed-1.png
  Video:       test-results/dashboard-due-dates-Dashbo-5301d-odo-with-a-past-due-date-C--chromium/video.webm
  Trace:       test-results/dashboard-due-dates-Dashbo-5301d-odo-with-a-past-due-date-C--chromium/trace.zip
