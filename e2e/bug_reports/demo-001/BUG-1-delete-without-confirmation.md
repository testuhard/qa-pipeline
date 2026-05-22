---
runId: demo-001
producedBy: HEALER
producedAt: 2026-05-22T14:35:00Z
inputs:
  - e2e/tests/dashboard/todos.spec.ts
---

ID:       BUG-2026-05-22-1
TITLE:    Delete button removes todos immediately, no confirmation
SEVERITY: Medium
PRIORITY: P2
STATUS:   New

ENVIRONMENT:
  App:      demo-app
  URL:      http://localhost:3000/dashboard
  Browser:  Chromium (Playwright)
  Run ID:   demo-001
  User:     demo@qa-pipeline.dev (Demo User)

HOW TO REPRODUCE:
  1. Sign in via `getByTestId('email-input')` and `getByTestId('password-input')`, click `getByTestId('login-submit')`.
  2. On `/dashboard`, click `getByTestId('todo-delete-t_1')` once.

EXPECTED RESULT:
  A confirmation control appears (per test plan TC-6). The todo is NOT removed until
  the user confirms a second time. This protects against accidental destructive clicks.

ACTUAL RESULT:
  The row for `t_1` is removed immediately on the first click. No confirmation step.
  The `DELETE /api/todos/t_1` request returns 200 with `{ "ok": true }`.
  The HTTP response is fine; the missing safeguard is on the UI layer.

CODE REFERENCE:
  Spec:        e2e/tests/dashboard/todos.spec.ts
  Page Object: DashboardPage.deleteTodo(id)
  Source under test: apps/demo-app/src/app/dashboard/dashboard.tsx — `deleteTodo` handler is called directly with no confirm step
  Line:        ~78 (Dashboard component)

CONSOLE ERRORS:
  None

NETWORK ERRORS:
  None (the DELETE returns 200 — the issue is UX, not server-side)

ARTIFACTS:
  Trace:       e2e/test-results/dashboard-todos-TC-6-should-require-a-delete-confirmation/trace.zip
  Screenshot:  e2e/test-results/dashboard-todos-TC-6-should-require-a-delete-confirmation/test-failed-1.png

NOTES:
  HEALER ran 5 self-repair attempts trying to locate a confirmation element (alertdialog,
  modal, inline confirm). None exists in the DOM. The behaviour matches the source code:
  `onClick={() => deleteTodo(t.id)}` calls the handler directly. This is a real defect,
  not a test problem — HEALER did not patch the test to pass against the current behaviour.

  Suggested fix scope: add a two-step confirmation. Options:
    - Inline: replace the Delete button with "Confirm delete" on first click, plus a Cancel.
    - Dialog: open a `<dialog>` with confirm/cancel buttons (browser-native, no library needed).
  Either approach keeps the test passing once the confirmation pattern is selectable by the spec.
