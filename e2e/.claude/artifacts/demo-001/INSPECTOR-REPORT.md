---
runId: demo-001
producedBy: INSPECTOR
producedAt: 2026-05-22T14:02:00Z
inputs:
  - "branch:feat/todo-validation"
mode: standard
---

# INSPECTOR Report — demo-001

## Files changed

| File | Lines | Type |
|---|---|---|
| `apps/demo-app/src/app/api/todos/route.ts` | +5 / -1 | backend |
| `apps/demo-app/src/app/api/todos/[id]/route.ts` | +6 / -0 | backend |
| `apps/demo-app/src/app/dashboard/dashboard.tsx` | +12 / -2 | frontend |

## Step 2 — What Changed

A todo's `text` field is now **validated on both the client and the API**:

- **Empty text** is rejected with the message `"Todo text is required"`.
- **Text longer than 200 characters** is rejected with `"Text must be 200 characters or fewer"`.

Previously, the client only checked for whitespace and the API accepted any string. Now the rules are enforced consistently in both places.

User-visible differences:
- Submitting the "Add a todo" form with an empty input now shows an inline error banner above the form.
- Pasting a 300-character string into the input now caps it (HTML `maxLength={200}`) and submits at the limit; an API attempt past the limit returns 400.
- The same rules apply when editing a todo via PATCH (currently no UI for editing, but the rules cover any future client).

Scope: **fullstack** (frontend + backend API).
No auth changes. No schema changes.

## Step 3 — What Could Break

| File | Risk | Flag | Why |
|---|---|---|---|
| `api/todos/route.ts` | MEDIUM | `[DATA-MUTATION]` | Validation logic on the create path. Existing clients sending whitespace-only text now get a 400 instead of a 201. |
| `api/todos/[id]/route.ts` | MEDIUM | `[DATA-MUTATION]` | Same as above for PATCH. |
| `dashboard.tsx` | LOW | `[CROSS-FEATURE]` | New inline error banner could collide visually with the existing API error banner. |

**Existing tests to re-run**: none — this is a green-field feature; no spec files exist yet.

**Test data assumptions that may have changed**: API responses now include `error` field with specific message text; tests must assert against the exact strings.

## Step 4 — Page Object & Helper Inventory

**Existing page objects relevant to this change**: none. Both `LoginPage` and `DashboardPage` will need to be created.

**Existing helpers**: none.

**Missing — would need to be created**:
- `LoginPage` — covers `/login` (needed because dashboard tests log in via UI flow)
- `DashboardPage` — covers `/dashboard` (the add-todo, delete, toggle interactions)

## Step 5 — Verified Element Identifiers

All identifiers verified against the live app at http://localhost:3000 on 2026-05-22T14:05Z.

### `/login`

| Element | Selector | Notes |
|---|---|---|
| Email input | `getByTestId('email-input')` | Required, `type="email"` |
| Password input | `getByTestId('password-input')` | Required, `type="password"` |
| Submit button | `getByTestId('login-submit')` | Disabled while submitting |
| Error banner | `getByTestId('login-error')` | Visible only after a failed login |
| Demo hint | `getByTestId('login-hint')` | Static |

### `/dashboard`

| Element | Selector | Notes |
|---|---|---|
| Current user label | `getByTestId('current-user')` | Static text |
| Sign-out button | `getByTestId('logout-button')` | |
| Tiles container | `getByTestId('dashboard-tiles')` | |
| Total count | `getByTestId('tile-total')` | Numeric value |
| Open count | `getByTestId('tile-open')` | Numeric value |
| Done count | `getByTestId('tile-done')` | Numeric value |
| Error banner | `getByTestId('dashboard-error')` | Inline error from the dashboard |
| Add todo form | `getByTestId('add-todo-form')` | |
| New todo input | `getByTestId('new-todo-input')` | `maxLength=200` |
| Add submit | `getByTestId('add-todo-submit')` | |
| Empty state | `getByTestId('todos-empty')` | Only when 0 todos |
| Todo list | `getByTestId('todo-list')` | |
| Todo item (per id) | `getByTestId('todo-item-{id}')` | `data-state="open|done"` |
| Toggle (per id) | `getByTestId('todo-toggle-{id}')` | Checkbox |
| Text (per id) | `getByTestId('todo-text-{id}')` | |
| Delete (per id) | `getByTestId('todo-delete-{id}')` | **No confirmation dialog** — note for testing |

## Step 6 — What to Test

| # | Priority | Title | Page object |
|---|---|---|---|
| 1 | P0 | should sign in with valid credentials | LoginPage |
| 2 | P1 | should reject empty todo text with inline error | DashboardPage |
| 3 | P1 | should add a todo and increment Total + Open counts | DashboardPage |
| 4 | P1 | should toggle a todo and move it from Open to Done count | DashboardPage |
| 5 | P2 | should reject text longer than 200 characters at the API | DashboardPage |
| 6 | P2 | should require a delete confirmation before removing a todo | DashboardPage |

Test #6 was added because there's currently no confirmation step on delete — a single accidental click destroys data. HEALER will surface this as a real bug.

## Step 7 — Approval

Report saved. Awaiting engineer OK before invoking ARCHITECT.

For the demo run, the engineer approved on 2026-05-22T14:08:00Z with `mode=standard`.

## Step 8 — Handoff

→ ARCHITECT with this report as input, mode=`standard`.

---

```
[INSPECTOR] Analysis complete · RUN-ID=demo-001
  Risk level:    MEDIUM
  Files changed: 3
  Verified elements: 21
  Existing tests to re-run: none
  Report:        e2e/.claude/artifacts/demo-001/INSPECTOR-REPORT.md
  Handed off to: ARCHITECT (mode=standard)
```
