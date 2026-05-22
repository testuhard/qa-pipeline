/**
 * In-memory store for the demo app.
 *
 * NOTE: This is intentionally in-memory — the demo app is the system under test
 * for the qa-pipeline framework, not a production app. Data resets when the
 * Next.js server restarts.
 *
 * For multi-user isolation in tests, prefer creating tests that work with the
 * default demo user, or reset state via the /api/__test__/reset endpoint.
 */

export type Todo = {
  id: string;
  text: string;
  done: boolean;
  createdAt: string; // ISO timestamp
  dueDate?: string;  // YYYY-MM-DD, optional
};

export type User = {
  id: string;
  email: string;
  // Plain-text password for demo only. In a real app: hashed + salted.
  password: string;
  name: string;
};

export type Session = {
  token: string;
  userId: string;
  createdAt: string;
};

// ── seed data ─────────────────────────────────────────

const DEFAULT_USER: User = {
  id: 'u_demo',
  email: 'demo@qa-pipeline.dev',
  password: 'pipeline123',
  name: 'Demo User',
};

const seedTodos: Todo[] = [
  {
    id: 't_1',
    text: 'Review the qa-pipeline INSPECTOR report',
    done: true,
    createdAt: '2026-01-15T09:00:00.000Z',
    dueDate: '2026-01-20',
  },
  {
    id: 't_2',
    text: 'Approve the test plan at GATE 1',
    done: false,
    createdAt: '2026-01-15T10:30:00.000Z',
    dueDate: '2026-01-18',
  },
  {
    id: 't_3',
    text: 'Inspect HEALER bug reports before commit',
    done: false,
    createdAt: '2026-01-15T11:15:00.000Z',
  },
];

// ── module-scoped state ───────────────────────────────

declare global {
  // eslint-disable-next-line no-var
  var __qa_store__: {
    users: User[];
    sessions: Session[];
    todos: Todo[];
  } | undefined;
}

function getStore() {
  if (!globalThis.__qa_store__) {
    globalThis.__qa_store__ = {
      users: [DEFAULT_USER],
      sessions: [],
      todos: [...seedTodos],
    };
  }
  return globalThis.__qa_store__;
}

// ── public API ────────────────────────────────────────

export const store = {
  findUserByEmail(email: string): User | undefined {
    return getStore().users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  createSession(userId: string): Session {
    const session: Session = {
      token: `sess_${Math.random().toString(36).slice(2)}_${Date.now().toString(36)}`,
      userId,
      createdAt: new Date().toISOString(),
    };
    getStore().sessions.push(session);
    return session;
  },

  findSession(token: string): Session | undefined {
    return getStore().sessions.find((s) => s.token === token);
  },

  deleteSession(token: string): void {
    const s = getStore();
    s.sessions = s.sessions.filter((sess) => sess.token !== token);
  },

  findUser(userId: string): User | undefined {
    return getStore().users.find((u) => u.id === userId);
  },

  listTodos(): Todo[] {
    return [...getStore().todos].sort((a, b) =>
      a.createdAt < b.createdAt ? -1 : 1
    );
  },

  createTodo(text: string, dueDate?: string): Todo {
    const todo: Todo = {
      id: `t_${Math.random().toString(36).slice(2, 9)}`,
      text,
      done: false,
      createdAt: new Date().toISOString(),
      ...(dueDate ? { dueDate } : {}),
    };
    getStore().todos.push(todo);
    return todo;
  },

  updateTodo(
    id: string,
    patch: Partial<Pick<Todo, 'text' | 'done'>> & { dueDate?: string | null }
  ): Todo | undefined {
    const todos = getStore().todos;
    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) return undefined;
    const { dueDate, ...rest } = patch;
    todos[idx] = { ...todos[idx], ...rest };
    if (dueDate === null) {
      delete todos[idx].dueDate;
    } else if (dueDate !== undefined) {
      todos[idx].dueDate = dueDate;
    }
    return todos[idx];
  },

  deleteTodo(id: string): boolean {
    const s = getStore();
    const before = s.todos.length;
    s.todos = s.todos.filter((t) => t.id !== id);
    return s.todos.length < before;
  },

  reset(): void {
    globalThis.__qa_store__ = undefined;
  },
};
