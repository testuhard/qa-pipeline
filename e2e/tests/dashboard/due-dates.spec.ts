import { test, expect } from '../../fixtures/authenticated-page';
import { DashboardPage } from '../../page-objects/dashboard/dashboard.page';

test.describe('Dashboard — Due Dates', () => {
  test.describe.configure({ retries: 0 });

  let dashboard: DashboardPage;

  test.beforeEach(async ({ authenticatedPage }) => {
    dashboard = new DashboardPage(authenticatedPage);
    await dashboard.goto();
  });

  test('TC-7: should show Overdue badge on an open todo with a past due date [C]', { tag: ['@smoke', '@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Setup: Verify seed todo t_2 is open', async () => {
      await expect(dashboard.todoItem('t_2')).toHaveAttribute('data-state', 'open');
    });

    await test.step('2. Verification: Due date label and Overdue badge are both visible', async () => {
      await expect(authenticatedPage.getByTestId('todo-due-t_2')).toBeVisible();
      await expect(authenticatedPage.getByTestId('todo-due-t_2')).toHaveText('Due 2026-01-18');
      await expect(authenticatedPage.getByTestId('todo-overdue-t_2')).toBeVisible();
      await expect(authenticatedPage.getByTestId('todo-overdue-t_2')).toHaveText('Overdue');
    });
  });

  test('TC-8: should NOT show Overdue badge on a todo with a future due date [C]', { tag: ['@smoke', '@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Action: Add a todo with a future due date', async () => {
      await authenticatedPage.getByTestId('new-todo-input').fill('Future task');
      await authenticatedPage.getByTestId('new-todo-due-date').fill('2099-12-31');
      await authenticatedPage.getByTestId('add-todo-submit').click();
    });

    await test.step('2. Verification: Row shows date label but no Overdue badge', async () => {
      const newRow = authenticatedPage.getByTestId('todo-list')
        .locator('[data-testid^="todo-item-"]')
        .filter({ hasText: 'Future task' });
      await expect(newRow).toBeVisible();
      await expect(newRow.locator('[data-testid^="todo-due-"]')).toHaveText('Due 2099-12-31');
      await expect(newRow.locator('[data-testid^="todo-overdue-"]')).not.toBeAttached();
    });
  });

  test('TC-9: should add a todo with a due date and persist the date label in the list [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Action: Add "Ship the release" with due date 2026-12-01', async () => {
      await authenticatedPage.getByTestId('new-todo-input').fill('Ship the release');
      await authenticatedPage.getByTestId('new-todo-due-date').fill('2026-12-01');
      await authenticatedPage.getByTestId('add-todo-submit').click();
    });

    await test.step('2. Verification: New row shows due date label with no Overdue badge', async () => {
      const newRow = authenticatedPage.getByTestId('todo-list')
        .locator('[data-testid^="todo-item-"]')
        .filter({ hasText: 'Ship the release' });
      await expect(newRow).toBeVisible();
      await expect(newRow.locator('[data-testid^="todo-due-"]')).toBeVisible();
      await expect(newRow.locator('[data-testid^="todo-due-"]')).toHaveText('Due 2026-12-01');
      await expect(newRow.locator('[data-testid^="todo-overdue-"]')).not.toBeAttached();
    });
  });

  test('TC-10: should add a todo without a due date and show neither date label nor Overdue badge [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Action: Add todo with text only, leaving due date empty', async () => {
      await authenticatedPage.getByTestId('new-todo-input').fill('No deadline task');
      await authenticatedPage.getByTestId('add-todo-submit').click();
    });

    await test.step('2. Verification: New row has no date label and no Overdue badge', async () => {
      const newRow = authenticatedPage.getByTestId('todo-list')
        .locator('[data-testid^="todo-item-"]')
        .filter({ hasText: 'No deadline task' });
      await expect(newRow).toBeVisible();
      await expect(newRow.locator('[data-testid^="todo-due-"]')).not.toBeAttached();
      await expect(newRow.locator('[data-testid^="todo-overdue-"]')).not.toBeAttached();
    });
  });

  test('TC-11: should clear the due date input after a todo is successfully added [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Action: Add a todo with text and a due date', async () => {
      await authenticatedPage.getByTestId('new-todo-input').fill('Clearance test');
      await authenticatedPage.getByTestId('new-todo-due-date').fill('2026-09-15');
      await authenticatedPage.getByTestId('add-todo-submit').click();
    });

    await test.step('2. Verification: Both text and due date inputs are cleared after add', async () => {
      await expect(authenticatedPage.getByTestId('new-todo-input')).toHaveValue('');
      await expect(authenticatedPage.getByTestId('new-todo-due-date')).toHaveValue('');
    });
  });

  test('TC-12: should NOT show Overdue badge on a completed todo with a past due date [C]', { tag: ['@regression'] }, async ({ authenticatedPage }) => {
    await test.step('1. Setup: Confirm seed todo t_1 is done and has a past due date', async () => {
      await expect(dashboard.todoItem('t_1')).toHaveAttribute('data-state', 'done');
      await expect(authenticatedPage.getByTestId('todo-due-t_1')).toBeVisible();
      await expect(authenticatedPage.getByTestId('todo-due-t_1')).toHaveText('Due 2026-01-20');
    });

    await test.step('2. Verification: Completed todo does NOT display an Overdue badge', async () => {
      await expect(authenticatedPage.getByTestId('todo-overdue-t_1')).not.toBeAttached();
    });
  });
});

test.describe('Dashboard — Due Dates (API)', () => {
  test.describe.configure({ retries: 0 });

  test('TC-13: should reject POST /api/todos with an invalid dueDate format and return 400 [C]', { tag: ['@regression', '@api'] }, async ({ authenticatedPage, request }) => {
    await test.step('1. Action: POST /api/todos with dueDate "not-a-date"', async () => {
      const res = await request.post('/api/todos', {
        data: { text: 'API date test', dueDate: 'not-a-date' },
      });

      await test.step('2. Verification: 400 with correct error message', async () => {
        expect(res.status()).toBe(400);
        const body = await res.json();
        expect(body.error).toBe('dueDate must be YYYY-MM-DD');
      });
    });
  });

  test('TC-14: should reject PATCH /api/todos/:id with an invalid dueDate format and return 400 [C]', { tag: ['@regression', '@api'] }, async ({ authenticatedPage, request }) => {
    await test.step('1. Action: PATCH /api/todos/t_2 with dueDate "20260101" (no hyphens)', async () => {
      const res = await request.patch('/api/todos/t_2', {
        data: { dueDate: '20260101' },
      });

      await test.step('2. Verification: 400 with correct error message', async () => {
        expect(res.status()).toBe(400);
        const body = await res.json();
        expect(body.error).toBe('dueDate must be YYYY-MM-DD');
      });
    });
  });

  test('TC-15: should return dueDate in the todo object when POST /api/todos succeeds [C]', { tag: ['@regression', '@api'] }, async ({ authenticatedPage, request }) => {
    await test.step('1. Action: POST /api/todos with valid dueDate "2026-12-31"', async () => {
      const res = await request.post('/api/todos', {
        data: { text: 'API happy path', dueDate: '2026-12-31' },
      });

      await test.step('2. Verification: 201 with dueDate present in returned todo', async () => {
        expect(res.status()).toBe(201);
        const body = await res.json();
        expect(body.todo.text).toBe('API happy path');
        expect(body.todo.dueDate).toBe('2026-12-31');
        expect(body.todo.done).toBe(false);
        expect(body.todo.id).toBeTruthy();
      });
    });
  });

  test('TC-16: should clear dueDate when PATCH /api/todos/:id with dueDate null [C]', { tag: ['@regression', '@api'] }, async ({ authenticatedPage, request }) => {
    await test.step('1. Setup: Ensure seed todo t_2 has a due date', async () => {
      const setRes = await request.patch('/api/todos/t_2', {
        data: { dueDate: '2026-01-18' },
      });
      expect(setRes.status()).toBe(200);
      const setBody = await setRes.json();
      expect(setBody.todo.dueDate).toBe('2026-01-18');
    });

    await test.step('2. Action: PATCH /api/todos/t_2 with dueDate null', async () => {
      const res = await request.patch('/api/todos/t_2', {
        data: { dueDate: null },
      });

      await test.step('3. Verification: 200 and dueDate removed from response and list', async () => {
        expect(res.status()).toBe(200);
        const body = await res.json();
        expect(body.todo.id).toBe('t_2');
        expect(body.todo.dueDate).toBeUndefined();

        const listRes = await request.get('/api/todos');
        const list = await listRes.json();
        const t2 = list.todos.find((t: { id: string }) => t.id === 't_2');
        expect(t2?.dueDate).toBeUndefined();
      });
    });
  });
});
