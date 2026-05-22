---
runId: feat-todo-due-dates
producedBy: ARCHITECT
producedAt: 2026-05-22T00:02:00.000Z
inputs:
  - e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md
mode: standard
---

# Test Plan — feat-todo-due-dates

## Summary

Total cases: 9 (P0: 2, P1: 7, P2: 0, P3: 0)
Risk flags covered: [DATA-MUTATION], [CROSS-FEATURE]
Mode: standard
Report source: e2e/.claude/artifacts/feat-todo-due-dates/INSPECTOR-REPORT.md

> **Note:** P2 cases (API impossible-date gap, role-boundary) are deferred to a future deep run. The [HIGH] confirmed bug (TC-12) is included in P1 — it is a known defect surfaced by the INSPECTOR that the test suite must prove.

---

## Test Cases

---

### TC-7: should show Overdue badge on an open todo with a past due date [C]

Priority: P0
Tags: @smoke, @regression
Tracker ID: [C]

Preconditions:
- User is authenticated as demo user
- Starting page: /dashboard
- Seed todo `t_2` exists with `dueDate: '2026-01-18'` (past) and `data-state="open"`

Steps:
1. Navigate to `/dashboard` via `DashboardPage.goto()`
2. Locate the todo row for `t_2` using `getByTestId('todo-item-t_2')`
3. Inspect the Overdue badge element `getByTestId('todo-overdue-t_2')`

Expected Result:
`getByTestId('todo-overdue-t_2')` is visible and contains the text `"Overdue"`.
`getByTestId('todo-due-t_2')` is also visible showing `"Due 2026-01-18"`.

Page Object: `DashboardPage.goto()` + inline locators for badge/due elements
Helper: none

---

### TC-8: should NOT show Overdue badge on a todo with a future due date [C]

Priority: P0
Tags: @smoke, @regression
Tracker ID: [C]

Preconditions:
- User is authenticated as demo user
- Starting page: /dashboard

Steps:
1. Navigate to `/dashboard` via `DashboardPage.goto()`
2. Fill `getByTestId('new-todo-input')` with `"Future task"`
3. Fill `getByTestId('new-todo-due-date')` with `"2099-12-31"`
4. Click `getByTestId('add-todo-submit')`
5. Wait for the new todo row to appear in the list
6. Inspect the new todo row's overdue badge

Expected Result:
The new todo row is visible. `getByTestId('todo-overdue-{newId}')` does NOT exist / is not visible.
`getByTestId('todo-due-{newId}')` IS visible and contains `"Due 2099-12-31"`.

Page Object: `DashboardPage.goto()`, `DashboardPage.addTodo()` (text only) + inline locators
Helper: none

---

### TC-9: should add a todo with a due date and persist the date label in the list [C]

Priority: P1
Tags: @regression
Tracker ID: [C]

Preconditions:
- User is authenticated as demo user
- Starting page: /dashboard

Steps:
1. Navigate to `/dashboard` via `DashboardPage.goto()`
2. Fill `getByTestId('new-todo-input')` with `"Ship the release"`
3. Fill `getByTestId('new-todo-due-date')` with `"2026-12-01"`
4. Click `getByTestId('add-todo-submit')`
5. Locate the newly added todo row (by text `"Ship the release"`)
6. Inspect the due-date label on that row

Expected Result:
A todo row containing `"Ship the release"` is visible.
The due-date label for that row is visible and reads `"Due 2026-12-01"`.
No Overdue badge appears (date is in the future).

Page Object: `DashboardPage.goto()` + inline locators
Helper: none

---

### TC-10: should add a todo without a due date and show neither date label nor Overdue badge [C]

Priority: P1
Tags: @regression
Tracker ID: [C]

Preconditions:
- User is authenticated as demo user
- Starting page: /dashboard
- Due date input is left empty

Steps:
1. Navigate to `/dashboard` via `DashboardPage.goto()`
2. Fill `getByTestId('new-todo-input')` with `"No deadline task"`
3. Leave `getByTestId('new-todo-due-date')` empty
4. Click `getByTestId('add-todo-submit')`
5. Locate the new todo row by text `"No deadline task"`

Expected Result:
The todo row is visible.
No element matching `getByTestId('todo-due-{newId}')` is present in the DOM.
No element matching `getByTestId('todo-overdue-{newId}')` is present in the DOM.

Page Object: `DashboardPage.goto()`, `DashboardPage.addTodo()` + inline locators
Helper: none

---

### TC-11: should clear the due date input after a todo is successfully added [C]

Priority: P1
Tags: @regression
Tracker ID: [C]

Preconditions:
- User is authenticated as demo user
- Starting page: /dashboard

Steps:
1. Navigate to `/dashboard` via `DashboardPage.goto()`
2. Fill `getByTestId('new-todo-input')` with `"Clearance test"`
3. Fill `getByTestId('new-todo-due-date')` with `"2026-09-15"`
4. Click `getByTestId('add-todo-submit')`
5. Wait for the new todo row to appear
6. Read the value of `getByTestId('new-todo-due-date')`

Expected Result:
`getByTestId('new-todo-due-date')` has an empty value (`""`).
`getByTestId('new-todo-input')` also has an empty value (`""`).

Page Object: `DashboardPage.goto()` + inline locators
Helper: none

---

### TC-12: should NOT show Overdue badge on a completed todo with a past due date [C]

Priority: P1
Tags: @regression
Tracker ID: [C]

> **Note from INSPECTOR:** This test directly surfaces the planted HIGH-severity defect. Seed todo `t_1` is `done: true` with `dueDate: '2026-01-20'` (past). The current `isOverdue` logic does not check `!t.done`, so the badge incorrectly renders. **Expected to FAIL against the current branch — this is the intended outcome.**

Preconditions:
- User is authenticated as demo user
- Starting page: /dashboard
- Seed todo `t_1` exists: `done: true`, `dueDate: '2026-01-20'` (past)

Steps:
1. Navigate to `/dashboard` via `DashboardPage.goto()`
2. Locate the todo row for `t_1` using `getByTestId('todo-item-t_1')`
3. Confirm it has `data-state="done"` (already completed)
4. Inspect the Overdue badge element `getByTestId('todo-overdue-t_1')`

Expected Result:
`getByTestId('todo-overdue-t_1')` is NOT visible / does not exist.
A completed todo should never display an "Overdue" status — it is already done.

Page Object: `DashboardPage.goto()` + inline locator
Helper: none

---

### TC-13: should reject POST /api/todos with an invalid dueDate format and return 400 [C]

Priority: P1
Tags: @regression, @api
Tracker ID: [C]

Preconditions:
- User is authenticated (session cookie available via `request` fixture)

Steps:
1. Send `POST /api/todos` with body `{ "text": "API date test", "dueDate": "not-a-date" }`
2. Read the response status and body

Expected Result:
HTTP status is `400`.
Response body: `{ "error": "dueDate must be YYYY-MM-DD" }`.
No todo is created.

Page Object: none (API test)
Helper: Playwright `request` fixture

---

### TC-14: should reject PATCH /api/todos/:id with an invalid dueDate format and return 400 [C]

Priority: P1
Tags: @regression, @api
Tracker ID: [C]

Preconditions:
- User is authenticated (session cookie available via `request` fixture)
- Seed todo `t_2` exists

Steps:
1. Send `PATCH /api/todos/t_2` with body `{ "dueDate": "20260101" }` (wrong format — no hyphens)
2. Read the response status and body

Expected Result:
HTTP status is `400`.
Response body: `{ "error": "dueDate must be YYYY-MM-DD" }`.
Todo `t_2` is unchanged.

Page Object: none (API test)
Helper: Playwright `request` fixture

---

### TC-15: should return dueDate in the todo object when POST /api/todos succeeds [C]

Priority: P1
Tags: @regression, @api
Tracker ID: [C]

Preconditions:
- User is authenticated (session cookie available via `request` fixture)

Steps:
1. Send `POST /api/todos` with body `{ "text": "API happy path", "dueDate": "2026-12-31" }`
2. Read the response status and body

Expected Result:
HTTP status is `201`.
Response body contains `{ "todo": { "text": "API happy path", "dueDate": "2026-12-31", "done": false } }`.
`todo.id` is present and non-empty.

Page Object: none (API test)
Helper: Playwright `request` fixture
