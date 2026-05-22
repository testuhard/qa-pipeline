import { test as base, expect, type Page } from '@playwright/test';

/**
 * The authenticated-page fixture.
 *
 * This is the import every spec file MUST use:
 *
 *     import { test, expect } from '../../fixtures/authenticated-page';
 *
 * It provides an `authenticatedPage` argument that is a Playwright Page
 * already signed in as the demo user. The session is fresh per worker —
 * the in-memory store on the demo app is reset before this fixture runs.
 */

const DEMO_USER = {
  email: 'demo@qa-pipeline.dev',
  password: 'pipeline123',
};

type Fixtures = {
  authenticatedPage: Page;
};

export const test = base.extend<Fixtures>({
  authenticatedPage: async ({ page, request }, use) => {
    // Reset the demo app's in-memory store so this worker starts from seed data.
    await request.post('/api/__test__/reset');

    // Authenticate via the login endpoint and capture the session cookie.
    const res = await request.post('/api/auth/login', {
      data: DEMO_USER,
    });
    if (!res.ok()) {
      throw new Error(
        `Auth fixture: login failed with ${res.status()} — ${await res.text()}`,
      );
    }

    // The request context already has the session cookie. Apply it to the page context
    // so any subsequent `page.goto(...)` is authenticated.
    const cookies = await request.storageState();
    await page.context().addCookies(cookies.cookies);

    await use(page);
  },
});

export { expect, Page };
