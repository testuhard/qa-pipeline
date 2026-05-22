import { test, expect } from '../../fixtures/authenticated-page';
import { LoginPage } from '../../page-objects/auth/login.page';

test.describe('Login', () => {
  test.describe.configure({ retries: 0 });

  // This spec uses the raw `page` (not authenticatedPage) because login IS the test.
  // The fixture's reset-then-login side effect still runs and gives us a clean store.

  test('TC-1: should sign in with valid credentials [C]', { tag: ['@smoke'] }, async ({ page, request }) => {
    await test.step('1. Setup: Reset store and visit /login', async () => {
      // Reset the store so we know the demo user exists and no extra sessions.
      await request.post('/api/__test__/reset');
      const login = new LoginPage(page);
      await login.goto();
      await expect(page).toHaveURL(/\/login$/);
    });

    await test.step('2. Action: Submit valid credentials', async () => {
      const login = new LoginPage(page);
      await login.signIn('demo@qa-pipeline.dev', 'pipeline123');
    });

    await test.step('3. Verification: Land on /dashboard with user label', async () => {
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(page.getByTestId('current-user')).toHaveText('Demo User');
      await expect(page.getByTestId('dashboard-tiles')).toBeVisible();
    });
  });
});
