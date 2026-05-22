---
runId: demo-001
producedBy: ARCHITECT
producedAt: 2026-05-22T14:15:00Z
inputs:
  - e2e/.claude/artifacts/demo-001/INSPECTOR-REPORT.md
mode: standard
---

# Test Plan — demo-001

## Summary

Total cases: 6 (P0: 1, P1: 3, P2: 2, P3: 0)
Risk flags covered: `[DATA-MUTATION]`, `[CROSS-FEATURE]`
Mode: standard
Report source: `e2e/.claude/artifacts/demo-001/INSPECTOR-REPORT.md`

## Test Cases

### TC-1: should sign in with valid credentials

Priority: P0
Tags: `@smoke`
Tracker ID: `[C]`

Preconditions:
- App running at `http://localhost:3000`
- Demo user exists (seed data: `demo@qa-pipeline.dev` / `pipeline123`)
- Starting page: `/login`

Steps:
1. Navigate to `/login`.
2. Fill `getByTestId('email-input')` with `demo@qa-pipeline.dev`.
3. Fill `getByTestId('password-input')` with `pipeline123`.
4. Click `getByTestId('login-submit')`.

Expected Result:
- URL becomes `/dashboard`.
- `getByTestId('current-user')` is visible with text `Demo User`.
- `getByTestId('dashboard-tiles')` is visible.

Page Object: `LoginPage.signIn(email, password)` (new PO needed)
Helper: none

---

### TC-2: should reject empty todo text with inline error

Priority: P1
Tags: `@regression`
Tracker ID: `[C]`

Preconditions:
- Authenticated on `/dashboard`

Steps:
1. Leave `getByTestId('new-todo-input')` empty.
2. Click `getByTestId('add-todo-submit')`.

Expected Result:
- `getByTestId('dashboard-error')` is visible.
- Its text is exactly `Todo text is required`.
- The number of items in `getByTestId('todo-list')` is unchanged.

Page Object: `DashboardPage.addTodo(text)` (new PO needed)
Helper: none

---

### TC-3: should add a todo and increment Total + Open counts

Priority: P1
Tags: `@regression`
Tracker ID: `[C]`

Preconditions:
- Authenticated on `/dashboard`
- Note initial values of `tile-total` and `tile-open`

Steps:
1. Fill `getByTestId('new-todo-input')` with `Write portfolio README`.
2. Click `getByTestId('add-todo-submit')`.

Expected Result:
- A new `todo-item-*` row is visible with text `Write portfolio README`.
- `getByTestId('tile-total')` text has incremented by 1.
- `getByTestId('tile-open')` text has incremented by 1.
- `getByTestId('tile-done')` is unchanged.
- The input is cleared.

Page Object: `DashboardPage.addTodo(text)`, `DashboardPage.getCounts()`
Helper: none

---

### TC-4: should toggle a todo and move it from Open to Done count

Priority: P1
Tags: `@regression`
Tracker ID: `[C]`

Preconditions:
- Authenticated on `/dashboard`
- At least one open todo exists (use seed data — `t_2`: "Approve the test plan at GATE 1")

Steps:
1. Click `getByTestId('todo-toggle-t_2')`.

Expected Result:
- The row's `data-state` attribute is now `done`.
- `getByTestId('tile-open')` has decremented by 1.
- `getByTestId('tile-done')` has incremented by 1.

Page Object: `DashboardPage.toggleTodo(id)`, `DashboardPage.getCounts()`
Helper: none

---

### TC-5: should reject text longer than 200 characters at the API

Priority: P2
Tags: `@regression`, `@api`
Tracker ID: `[C]`

Preconditions:
- Authenticated session cookie available to the Playwright `request` context

Steps:
1. POST `/api/todos` with `{ text: <201 'a' characters> }`.

Expected Result:
- Response status is `400`.
- Response body's `error` field is exactly `Text must be 200 characters or fewer`.

Page Object: none (API test)
Helper: none

---

### TC-6: should require a delete confirmation before removing a todo

Priority: P2
Tags: `@regression`
Tracker ID: `[C]`

Preconditions:
- Authenticated on `/dashboard`
- At least one todo exists (seed `t_1`)

Steps:
1. Click `getByTestId('todo-delete-t_1')`.

Expected Result:
- A confirmation dialog or banner appears asking the user to confirm.
- The todo is NOT yet removed.
- Only after a second affirmative confirmation does the todo disappear.

Page Object: `DashboardPage.deleteTodo(id)` (new PO needed)
Helper: none

> **Note**: this case captures the *expected* behaviour per the test plan. The implementation currently deletes immediately. HEALER will surface this as a bug, not a test failure to repair.

---

## Coverage check

- [x] At least one P0 case per changed feature entry point — login (TC-1)
- [x] At least one P1 case per acceptance criterion — empty validation (TC-2), add+counts (TC-3), toggle+counts (TC-4)
- [x] Form negative cases — TC-2 (empty), TC-5 (overflow)
- [x] List edge — counts checked in TC-3 / TC-4
- [x] `[DATA-MUTATION]` flag has a P2 case — TC-5, TC-6
- [x] No invented selectors — every step references the Verified Element Identifiers table

## Awaiting GATE 1

The ORCHESTRATOR will present this plan to the engineer for approval before ENGINEER runs.

For the demo, the engineer approved on 2026-05-22T14:18:00Z.
