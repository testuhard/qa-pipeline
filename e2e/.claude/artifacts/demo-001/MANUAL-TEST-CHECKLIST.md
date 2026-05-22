---
runId: demo-001
producedBy: ARCHITECT
producedAt: 2026-05-22T14:15:00Z
inputs:
  - e2e/.claude/artifacts/demo-001/INSPECTOR-REPORT.md
mode: standard
---

# Manual Test Checklist — demo-001

**Feature**: Todo text validation (client + API)
**Tester**: _________________
**Environment**: ☐ Local ☐ Staging ☐ Production

## Positive cases

* [ ] Sign in with `demo@qa-pipeline.dev` / `pipeline123` → URL becomes `/dashboard`, user label shows `Demo User`
* [ ] Add a todo "Test task" via the form → row appears with that text, Total increments by 1
* [ ] Toggle an open todo → row gets strikethrough, Open count -1, Done count +1
* [ ] Toggle a done todo back → strikethrough removed, counts swap back
* [ ] Sign out → URL returns to `/login`

## Negative cases

* [ ] Submit Add-todo with empty input → inline error "Todo text is required" appears, no row added
* [ ] Submit Add-todo with only whitespace → same inline error, no row added
* [ ] Submit a 201-character string via API (`POST /api/todos`) → 400 with error "Text must be 200 characters or fewer"
* [ ] Log in with wrong password → error banner "Invalid email or password" appears, URL stays `/login`
* [ ] Hit `/dashboard` while logged out → redirect to `/login`

## Edge cases

* [ ] Add exactly 200 characters → accepted, row appears, full text rendered (or truncated cleanly)
* [ ] Add a todo whose text is `<script>alert(1)</script>` → text rendered as plain text, no script execution
* [ ] Delete the last open todo → empty state appears, counts go to 0
* [ ] Click delete button → **expected**: confirmation prompt before removal; **observed**: row disappears immediately (see BUG-1)
* [ ] Refresh the page after toggling 3 todos → toggled state persists (in-memory store) until server restart
