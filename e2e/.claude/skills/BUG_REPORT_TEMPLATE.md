---
name: BUG_REPORT_TEMPLATE
description: Standardised bug report format for HEALER and SCRIBE. Every confirmed bug uses this exact structure.
configRef: e2e/.claude/council.config.json
appliesTo:
  - "e2e/bug_reports/**/*.md"
---

# Bug Report Template

Use this exact format for every confirmed bug. Do not summarise or skip fields.

Save to: `[bugReportsRoot]/[RUN-ID]/BUG-[N]-[short-slug].md`

Example: `e2e/bug_reports/feat-login-validation/BUG-1-login-accepts-empty-password.md`

---

```markdown
---
runId: [RUN-ID]
producedBy: HEALER
producedAt: [ISO 8601 UTC]
inputs:
  - [spec file path that surfaced the bug]
---

ID:       BUG-[YYYY-MM-DD]-[N]
TITLE:    [verb + object + condition — e.g. "Login submits with empty password and returns 500"]
SEVERITY: Critical | High | Medium | Low
PRIORITY: P1 | P2 | P3 | P4
STATUS:   New

ENVIRONMENT:
  App:      [app under test from council.config.json → project.appUnderTest]
  URL:      [exact URL where the bug was observed]
  Browser:  Chromium (Playwright)
  Run ID:   [RUN-ID]
  User:     [demo / test user, or "anonymous"]

HOW TO REPRODUCE:
  1. [exact step — use the verified element identifier, e.g. "Click getByTestId('login-submit')"]
  2. ...

EXPECTED RESULT:
  [Specific, verifiable outcome — not "works correctly". Quote text where the test plan provided it.]

ACTUAL RESULT:
  [What actually happened. Include the request URL and status if a 4xx/5xx is involved.]

CODE REFERENCE:
  Spec:        [relative path of the spec file]
  Page Object: [class name if applicable]
  Line:        [if identifiable]

CONSOLE ERRORS:
  [Paste JS console errors, or "None"]

NETWORK ERRORS:
  [Paste any 4xx/5xx responses, or "None"]

ARTIFACTS:
  Trace:       [path to playwright trace.zip, if available]
  Screenshot:  [path, if available]
```

---

## Severity guide

| Severity | Criteria |
|---|---|
| Critical | Data loss, security breach, auth bypass, complete feature broken, production down |
| High | Core user flow broken, financial data incorrect, blocking a release |
| Medium | Feature partially broken, workaround available, affects subset of users |
| Low | UI cosmetic issue, minor text error, non-blocking edge case |

## Priority guide

| Priority | Criteria |
|---|---|
| P1 | Fix before release; blocks shipping |
| P2 | Fix in current sprint |
| P3 | Fix in next sprint |
| P4 | Fix when convenient / backlog |

## Slug rules

- kebab-case derived from the title
- Maximum 60 characters
- No filler words ("the", "a", "an")
- Distinctive enough to recognise the bug at a glance

Examples:
- `BUG-1-login-accepts-empty-password.md`
- `BUG-2-toggle-todo-loses-completion-state.md`
- `BUG-3-delete-button-removes-wrong-row.md`
