---
runId: feat-todo-due-dates
producedBy: INSPECTOR
producedAt: 2026-05-22T00:01:00.000Z
inputs:
  - feat/todo-due-dates
mode: standard
---

# INSPECTOR Report — feat-todo-due-dates

## Affected Files

| File | Type | Change summary |
|---|---|---|
| `apps/demo-app/src/lib/store.ts` | Backend model | `Todo` type gains `dueDate?: string`; `createTodo` and `updateTodo` extended |
| `apps/demo-app/src/app/api/todos/route.ts` | API — POST | Accepts and validates `dueDate` field |
| `apps/demo-app/src/app/api/todos/[id]/route.ts` | API — PATCH | Accepts and validates `dueDate` field |
| `apps/demo-app/src/app/dashboard/dashboard.tsx` | Frontend | Date picker in add form; due-date label and Overdue badge per todo row |
| `apps/demo-app/src/app/globals.css` | Styles | New classes `.todo-due`, `.badge`, `.badge-overdue` |

---

## What Changed

From the user's perspective: todos now have an **optional due date**. When creating a todo, a date picker appears next to the text input. If a due date is set:

- The todo row shows a "Due YYYY-MM-DD" label.
- If the due date is **in the past**, an **"Overdue"** badge (red) also appears.
- If no due date is set, neither label nor badge appears.

**Scope:** `fullstack` — touches data model, both API routes (POST/PATCH), and the dashboard UI.

**API contract changes:**
- `POST /api/todos` — now accepts optional `dueDate: string` (YYYY-MM-DD). Invalid format returns `400 { error: "dueDate must be YYYY-MM-DD" }`.
- `PATCH /api/todos/:id` — now accepts optional `dueDate: string` (YYYY-MM-DD). Invalid format returns `400 { error: "dueDate must be YYYY-MM-DD" }`.
- Response shape of both endpoints now includes `dueDate` in the returned `todo` object when set.

**Seed data changes:** `t_1` (done) gains `dueDate: '2026-01-20'`; `t_2` (open) gains `dueDate: '2026-01-18'`. Both are past dates relative to today (2026-05-22). Existing tests that reference `t_1` or `t_2` may be affected if they assert on the todo row content.

---

## What Could Break

### `[HIGH]` `[DATA-MUTATION]` Overdue badge shows on completed todos

**Risk:** `REAL_BUG` — confirmed in source.

The `isOverdue` calculation in `dashboard.tsx` line 175:

```tsx
const isOverdue = !!t.dueDate && t.dueDate < today;
```

is missing `&& !t.done`. A completed todo with a past due date will display the red "Overdue" badge. Seed todo `t_1` (done, dueDate='2026-01-20') reproduces this immediately on page load.

**Expected behaviour:** Overdue badge should only appear on *open* todos whose due date is past.
**Actual behaviour:** Badge appears regardless of completion state.

---

### `[MEDIUM]` `[DATA-MUTATION]` API date validation accepts impossible dates

**Risk:** MEDIUM — the YYYY-MM-DD regex (`/^\d{4}-\d{2}-\d{2}$/`) validates format only, not calendar validity. A client can submit `dueDate: "2026-02-30"` and it will be accepted and stored without error.

---

### `[MEDIUM]` `[CROSS-FEATURE]` Seed data change may break existing TC-4 (toggle) and TC-6 (delete)

**Risk:** Existing tests reference `t_1` and `t_2` by ID. Now that these todos carry due dates and `t_1` shows an "Overdue" badge, any assertion on `data-state` or row content could still pass — but visual noise on the row is a changed baseline that future snapshot or text-match tests could trip on.

Existing spec: `e2e/tests/dashboard/todos.spec.ts` — re-run required.

---

### `[LOW]` CSS-only change — `.badge`, `.badge-overdue`, `.todo-due`

New styles in `globals.css`. No logic impact. Low regression risk on layout.

---

## Semantic Flags Summary

| Flag | Raised by |
|---|---|
| `[DATA-MUTATION]` | POST `/api/todos`, PATCH `/api/todos/:id` now write `dueDate` to store |
| `[CROSS-FEATURE]` | `store.ts` change touches shared `Todo` type used by all todo operations |
| `[MEDIUM]` | Conditional rendering bug; date format validation gap |

**Existing tests to re-run:**
- `e2e/tests/dashboard/todos.spec.ts` (TC-2 through TC-6 — all touch `t_1` or `t_2`)

---

## Page Object & Helper Inventory

**Existing page objects relevant to this change:**

| Class | File | Methods available |
|---|---|---|
| `DashboardPage` | `e2e/page-objects/dashboard/dashboard.page.ts` | `goto()`, `addTodo(text)`, `toggleTodo(id)`, `deleteTodo(id)`, `getCounts()`, `todoItem(id)`, `getErrorText()` |

**Missing — would need to be created:**
- `DashboardPage` needs new methods: `setDueDate(date)`, `getDueDateLabel(id)`, `hasOverdueBadge(id)` — or these can be inline locator calls in the spec.

**Existing helpers / API managers:**
- None in `e2e/utils/` currently.

---

## Verified Element Identifiers

Verified from source (`dashboard.tsx`). App not started; selectors confirmed against `data-testid` attributes in component markup.

| Element | Selector | Source | Notes |
|---|---|---|---|
| Due date input (add form) | `getByTestId('new-todo-due-date')` | Source-verified | `type="date"`, `aria-label="Due date (optional)"` |
| Due date label (per todo) | `getByTestId('todo-due-{id}')` | Source-verified | Text: `"Due YYYY-MM-DD"` |
| Overdue badge (per todo) | `getByTestId('todo-overdue-{id}')` | Source-verified | Text: `"Overdue"`. Only renders when `isOverdue === true` |
| Todo item row | `getByTestId('todo-item-{id}')` | Source-verified | `data-state="open\|done"` |
| Todo toggle checkbox | `getByTestId('todo-toggle-{id}')` | Source-verified | Existing |
| Add todo text input | `getByTestId('new-todo-input')` | Source-verified | Existing |
| Add submit button | `getByTestId('add-todo-submit')` | Source-verified | Existing |
| Dashboard error banner | `getByTestId('dashboard-error')` | Source-verified | Existing |

---

## What to Test

### P0 — Smoke (must pass before any deploy)

| # | Title | Precondition | Key verification |
|---|---|---|---|
| S-1 | should display Overdue badge on open todo with past due date | Authenticated; seed `t_2` has `dueDate: '2026-01-18'` (past) and is open | `getByTestId('todo-overdue-t_2')` is visible |
| S-2 | should NOT display Overdue badge on a todo with a future due date | Add a todo with tomorrow's date | `todo-overdue-{new-id}` is not present |

### P1 — Happy path (new / changed feature acceptance criteria)

| # | Title | Precondition | Key verification |
|---|---|---|---|
| H-1 | should add a todo with a due date and display the date label | Authenticated; dashboard open | `todo-due-{id}` shows `"Due YYYY-MM-DD"` |
| H-2 | should add a todo without a due date and show no date label or badge | Authenticated; leave date picker empty | `todo-due-{id}` absent; `todo-overdue-{id}` absent |
| H-3 | should clear the due date input after a todo is successfully added | Set date, submit | `getByTestId('new-todo-due-date')` value is empty string |
| H-4 | should NOT show Overdue badge on a COMPLETED todo with a past due date | Seed `t_1` is done and has `dueDate: '2026-01-20'` (past) | `getByTestId('todo-overdue-t_1')` is NOT visible **[catches the planted bug]** |
| H-5 | should reject POST /api/todos with invalid dueDate format and return 400 | API call with `dueDate: "not-a-date"` | HTTP 400, `body.error === "dueDate must be YYYY-MM-DD"` |
| H-6 | should reject PATCH /api/todos/:id with invalid dueDate format and return 400 | API call with `dueDate: "20260101"` | HTTP 400, `body.error === "dueDate must be YYYY-MM-DD"` |
| H-7 | should accept POST /api/todos with valid dueDate and return dueDate in response | API call with `dueDate: "2026-12-31"` | HTTP 201, `body.todo.dueDate === "2026-12-31"` |

**Page objects:** Use `DashboardPage` (existing) + inline locators for new elements. No new PO class required — add methods `setDueDate(date)`, `getDueDateLabel(id)`, `isOverdueBadgeVisible(id)` directly on `DashboardPage` or use inline `page.getByTestId(...)` in spec.

---

## Risk Summary

| Risk level | Count | Notes |
|---|---|---|
| `[HIGH]` | 1 | Overdue badge on completed todos — **confirmed bug in source** |
| `[MEDIUM]` | 2 | Date format gap; seed data change touching existing tests |
| `[LOW]` | 1 | CSS-only |

**Recommendation:** H-4 (`should NOT show Overdue badge on completed todo`) is the most valuable test in this run — it directly surfaces the planted defect. Flag as must-have even if scope is narrowed.
