import type { Page, Locator } from '@playwright/test';

export type DashboardCounts = {
  total: number;
  open: number;
  done: number;
};

export class DashboardPage {
  private readonly page: Page;
  private readonly currentUser: Locator;
  private readonly logoutButton: Locator;
  private readonly tiles: Locator;
  private readonly tileTotal: Locator;
  private readonly tileOpen: Locator;
  private readonly tileDone: Locator;
  private readonly errorBanner: Locator;
  private readonly newTodoInput: Locator;
  private readonly addSubmit: Locator;
  private readonly todoList: Locator;
  private readonly emptyState: Locator;

  constructor(page: Page) {
    this.page = page;
    this.currentUser = page.getByTestId('current-user');
    this.logoutButton = page.getByTestId('logout-button');
    this.tiles = page.getByTestId('dashboard-tiles');
    this.tileTotal = page.getByTestId('tile-total');
    this.tileOpen = page.getByTestId('tile-open');
    this.tileDone = page.getByTestId('tile-done');
    this.errorBanner = page.getByTestId('dashboard-error');
    this.newTodoInput = page.getByTestId('new-todo-input');
    this.addSubmit = page.getByTestId('add-todo-submit');
    this.todoList = page.getByTestId('todo-list');
    this.emptyState = page.getByTestId('todos-empty');
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
  }

  async addTodo(text: string): Promise<void> {
    await this.newTodoInput.fill(text);
    await this.addSubmit.click();
  }

  async toggleTodo(id: string): Promise<void> {
    await this.page.getByTestId(`todo-toggle-${id}`).click();
  }

  async deleteTodo(id: string): Promise<void> {
    await this.page.getByTestId(`todo-delete-${id}`).click();
  }

  async getCounts(): Promise<DashboardCounts> {
    const [t, o, d] = await Promise.all([
      this.tileTotal.innerText(),
      this.tileOpen.innerText(),
      this.tileDone.innerText(),
    ]);
    return { total: Number(t), open: Number(o), done: Number(d) };
  }

  async getErrorText(): Promise<string | null> {
    if (await this.errorBanner.isVisible()) {
      return this.errorBanner.innerText();
    }
    return null;
  }

  todoItem(id: string): Locator {
    return this.page.getByTestId(`todo-item-${id}`);
  }
}
