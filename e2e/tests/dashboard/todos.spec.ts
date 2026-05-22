import { test, expect } from '../../fixtures/authenticated-page';
import { DashboardPage } from '../../page-objects/dashboard/dashboard.page';

test.describe('Dashboard — Todos', () => {
  test.describe.configure({ retries: 0 });

  let dashboard: DashboardPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    dashboard = new DashboardPage(authenticatedPage);
    await dashboard.goto();
  });

  test('TC-2: should reject empty todo text with inline error [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    let beforeCount = 0;

    await test.step('1. Setup: Note initial todo count', async () => {
      const counts = await dashboard.getCounts();
      beforeCount = counts.total;
    });

    await test.step('2. Action: Submit Add form with empty input', async () => {
      await dashboard.addTodo('');
    });

    await test.step('3. Verification: Inline error appears, no row added', async () => {
      await expect(authenticatedPage.getByTestId('dashboard-error')).toBeVisible();
      await expect(authenticatedPage.getByTestId('dashboard-error')).toHaveText('Todo text is required');
      const after = await dashboard.getCounts();
      expect(after.total).toBe(beforeCount);
    });
  });

  test('TC-3: should add a todo and increment Total and Open counts [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    let before = { total: 0, open: 0, done: 0 };

    await test.step('1. Setup: Capture initial counts', async () => {
      before = await dashboard.getCounts();
    });

    await test.step('2. Action: Add "Write portfolio README"', async () => {
      await dashboard.addTodo('Write portfolio README');
    });

    await test.step('3. Verification: New row visible, counts increment', async () => {
      await expect(authenticatedPage.getByText('Write portfolio README')).toBeVisible();
      const after = await dashboard.getCounts();
      expect(after.total).toBe(before.total + 1);
      expect(after.open).toBe(before.open + 1);
      expect(after.done).toBe(before.done);
      await expect(authenticatedPage.getByTestId('new-todo-input')).toHaveValue('');
    });
  });

  test('TC-4: should toggle a todo and move it from Open to Done [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    let before = { total: 0, open: 0, done: 0 };

    await test.step('1. Setup: Capture initial counts, locate seed todo t_2', async () => {
      before = await dashboard.getCounts();
      await expect(dashboard.todoItem('t_2')).toHaveAttribute('data-state', 'open');
    });

    await test.step('2. Action: Click the toggle on t_2', async () => {
      await dashboard.toggleTodo('t_2');
    });

    await test.step('3. Verification: state=done, Open -1, Done +1', async () => {
      await expect(dashboard.todoItem('t_2')).toHaveAttribute('data-state', 'done');
      const after = await dashboard.getCounts();
      expect(after.open).toBe(before.open - 1);
      expect(after.done).toBe(before.done + 1);
      expect(after.total).toBe(before.total);
    });
  });

  test('TC-5: should reject text longer than 200 characters at the API [C]', { tag: ['@regression', '@api'] }, async ({ authenticatedPage, request }) => {
    await test.step('1. Action: POST /api/todos with 201 characters', async () => {
      const overflow = 'a'.repeat(201);
      const res = await request.post('/api/todos', { data: { text: overflow } });

      await test.step('2. Verification: 400 with exact error message', async () => {
        expect(res.status()).toBe(400);
        const body = await res.json();
        expect(body.error).toBe('Text must be 200 characters or fewer');
      });
    });
  });

  test('TC-6: should require a delete confirmation before removing a todo [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Setup: Verify seed todo t_1 exists', async () => {
      await expect(dashboard.todoItem('t_1')).toBeVisible();
    });

    await test.step('2. Action: Click the delete button on t_1', async () => {
      await dashboard.deleteTodo('t_1');
    });

    await test.step('3. Verification: A confirmation control appears, todo NOT yet removed', async () => {
      // Expected: a confirm dialog / confirm-state element should appear before deletion.
      // Looking for a generic confirm prompt; HEALER documents the exact selector if/when implemented.
      await expect(authenticatedPage.getByRole('alertdialog')).toBeVisible({ timeout: 2000 });
      await expect(dashboard.todoItem('t_1')).toBeVisible();
    });
  });
});
