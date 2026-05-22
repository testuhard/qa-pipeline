---
name: TEST_CASE_STANDARD
description: Playwright TypeScript test writing standards. Covers spec structure, page objects, fixtures, selectors, and required conventions.
configRef: e2e/.claude/council.config.json
appliesTo:
  - "e2e/tests/**/*.spec.ts"
  - "e2e/page-objects/**/*.page.ts"
---

# Test Case Writing Standard

This is the standard ENGINEER follows when writing spec files and page objects, and the one SENTINEL audits against.

> First read `e2e/.claude/skills/_HARD_CONSTRAINTS.md` and `e2e/.claude/council.config.json`. They take precedence over anything below.

## Before writing any test

1. **Read existing page objects** in `[pageObjectsRoot]/`. Use their methods. Never invent selectors.
2. If a page object doesn't yet exist:
   - Create `[pageObjectsRoot]/{feature}/{name}.page.ts`.
   - Selector priority: `getByTestId` → `getByRole` → `getByLabel` → `getByText` → `getByPlaceholder` → CSS (legacy fallback only).
   - No CSS class selectors in new page objects.
3. **Open the page in the running app** (headed Playwright or MCP) and verify:
   - Exact button / label text (copy from the DOM, not from a source comment).
   - Exact URLs and route params.
   - Real placeholder text.
   - Role-based visibility differences if relevant.
4. Read the helpers in `[utilsRoot]/` to understand what's already available before writing a new one.

## File locations

| Output | Path |
|---|---|
| Spec files | `[testsRoot]/{feature}/{kebab-name}.spec.ts` |
| Page objects | `[pageObjectsRoot]/{feature}/{name}.page.ts` |
| Fixtures | `[fixturesRoot]/{name}.ts` |
| Helpers | `[utilsRoot]/{name}.ts` |

## Required spec structure

```typescript
import { test, expect, type Page } from '../../fixtures/authenticated-page'; // NEVER from '@playwright/test'
import { FeaturePage } from '../../page-objects/{feature}/{name}.page';

test.describe('Feature name', () => {
  test.describe.configure({ retries: 0 }); // mandatory for stateful suites

  let featurePage: FeaturePage;

  test.beforeEach(async ({ authenticatedPage }) => {
    featurePage = new FeaturePage(authenticatedPage);
    await featurePage.goto();
  });

  test('TC-1: should do X', { tag: ['@smoke', '@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Setup: …', async () => {
      // prep / navigation
    });

    await test.step('2. Action: …', async () => {
      // user interactions via page object methods
    });

    await test.step('3. Verification: …', async () => {
      await expect(authenticatedPage.getByTestId('some-result')).toBeVisible();
      await expect(authenticatedPage.getByTestId('some-result')).toHaveText('exact text');
    });
  });
});
```

## Required fields per test

| Field | Format | Example |
|---|---|---|
| Title | `[Action] [Object] [Condition]` + tracker placeholder | `'should reject login with empty password [C]'` |
| Tracker ID | `[C]` placeholder | Don't assign real IDs |
| Tags | Array on the options object | `{ tag: ['@smoke', '@regression'] }` |
| Steps | `test.step()` with numbered prefix | `'1. Setup: …'`, `'2. Action: …'`, `'3. Verification: …'` |
| Assertions | Explicit `expect()` | Never an implicit pass |

## Tags

| Tag | Meaning |
|---|---|
| `@smoke` | Critical path — must pass before any deploy |
| `@regression` | Full regression suite |
| `@api` | API-only test (no browser interaction) |

## Coverage requirements per spec

- Minimum: **1 happy path + 2 negative cases + 1 edge case**.
- Auth / permission changes: include a role-boundary test.
- Forms: empty submit, max-length input, invalid format input.
- Lists / tables: empty state, single item, pagination boundary.

## Selectors

```typescript
// PREFERRED
await page.getByTestId('login-submit').click();

// ACCEPTABLE — semantic
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByLabel('Email').fill('demo@example.com');

// LAST RESORT
await page.locator('#legacy-id').click();

// NEVER in new code
await page.locator('.btn-primary').click();
```

## Page object pattern

```typescript
import type { Page, Locator } from '@playwright/test';

export class LoginPage {
  private readonly page: Page;
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly errorBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput    = page.getByTestId('email-input');
    this.passwordInput = page.getByTestId('password-input');
    this.submitButton  = page.getByTestId('login-submit');
    this.errorBanner   = page.getByTestId('login-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async getErrorText(): Promise<string | null> {
    if (await this.errorBanner.isVisible()) return this.errorBanner.innerText();
    return null;
  }
}
```

## Environment & credentials — never hardcode

- Base URL comes from `playwright.config.ts` (reads `project.appBaseUrl` from `council.config.json`).
- Test credentials come from a fixture, not a literal in a spec file.
- Environment names: never as raw strings; use a helper if you need to gate behaviour.

## Stability patterns

```typescript
// Prefer expect-based waits over fixed delays:
await expect(locator).toBeVisible({ timeout: 10_000 });

// Avoid:
await page.waitForTimeout(2000);

// For suites that mutate server state, ALWAYS:
test.describe.configure({ retries: 0 });
```

## Self-verification before finalising

Walk every step in headed Playwright (or MCP). If a step doesn't reproduce, fix the step — never mark a test "done" until the expected result is confirmed in the running app.
