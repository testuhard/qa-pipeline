---
runId: demo-001
producedBy: SCRIBE
producedAt: 2026-05-22T14:40:00Z
inputs:
  - e2e/bug_reports/demo-001/BUG-1-delete-without-confirmation.md
---

# Bug Report Summary — demo-001

## Results

Total tests run: 6
Pass: 5 | Repaired: 0 | Fail/Blocked: 1 | Confirmed bugs: 1

| Test | Outcome |
|---|---|
| TC-1: should sign in with valid credentials | PASS |
| TC-2: should reject empty todo text with inline error | PASS |
| TC-3: should add a todo and increment Total + Open counts | PASS |
| TC-4: should toggle a todo and move it from Open to Done | PASS |
| TC-5: should reject text longer than 200 characters at the API | PASS |
| TC-6: should require a delete confirmation before removing a todo | **CONFIRMED_BUG** |

## Confirmed bugs

| # | File | Title | Severity | Priority |
|---|---|---|---|---|
| 1 | BUG-1-delete-without-confirmation.md | Delete button removes todos immediately, no confirmation | Medium | P2 |

## Test files written

- `e2e/tests/auth/login.spec.ts` — 1 test case (TC-1)
- `e2e/tests/dashboard/todos.spec.ts` — 5 test cases (TC-2..6)
- `e2e/page-objects/auth/login.page.ts` — new
- `e2e/page-objects/dashboard/dashboard.page.ts` — new

## Next action for engineer

1. Review `BUG-1-delete-without-confirmation.md` in this folder.
2. File the bug in the corporate tracker using the draft as a template.
3. The Medium severity reflects user-impact (accidental deletion of a single todo) — escalate to High if production lists ever contain hundreds of items.
4. Replace `[C]` placeholder tracker IDs in the spec files with real IDs once filed.
5. Merge branch `qa/demo-001` after review.
