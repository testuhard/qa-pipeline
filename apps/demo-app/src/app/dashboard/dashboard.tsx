'use client';

import { useState } from 'react';
import type { Todo } from '@/lib/store';

export function Dashboard({ initialTodos }: { initialTodos: Todo[] }) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);
  const [newText, setNewText] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const openCount = todos.filter((t) => !t.done).length;
  const doneCount = todos.filter((t) => t.done).length;
  const totalCount = todos.length;

  async function addTodo(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const text = newText.trim();
    if (!text) {
      setError('Todo text is required');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, ...(newDueDate ? { dueDate: newDueDate } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Failed to add todo');
        return;
      }
      setTodos((prev) => [...prev, data.todo]);
      setNewText('');
      setNewDueDate('');
    } catch {
      setError('Network error');
    } finally {
      setBusy(false);
    }
  }

  async function toggleTodo(t: Todo) {
    const optimistic = todos.map((x) =>
      x.id === t.id ? { ...x, done: !x.done } : x
    );
    setTodos(optimistic);
    const res = await fetch(`/api/todos/${t.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !t.done }),
    });
    if (!res.ok) {
      // revert
      setTodos(todos);
      setError('Failed to update todo');
    }
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    setPendingDeleteId(null);
    const previous = todos;
    setTodos((prev) => prev.filter((t) => t.id !== id));
    const res = await fetch(`/api/todos/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setTodos(previous);
      setError('Failed to delete todo');
    }
  }

  return (
    <>
      {pendingDeleteId && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-title"
          aria-describedby="confirm-delete-desc"
          className="confirm-overlay"
          data-testid="confirm-delete-dialog"
        >
          <div className="confirm-box">
            <p id="confirm-delete-title"><strong>Delete todo?</strong></p>
            <p id="confirm-delete-desc">This cannot be undone.</p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
                data-testid="confirm-delete-confirm"
              >
                Delete
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setPendingDeleteId(null)}
                data-testid="confirm-delete-cancel"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="section-head">
        <h1>Todos</h1>
        <span className="eyebrow">{new Date().toLocaleDateString()}</span>
      </div>

      <div className="tiles" data-testid="dashboard-tiles">
        <div className="tile">
          <div className="tile-label">Total</div>
          <div className="tile-value" data-testid="tile-total">{totalCount}</div>
        </div>
        <div className="tile">
          <div className="tile-label">Open</div>
          <div className="tile-value" data-testid="tile-open">{openCount}</div>
        </div>
        <div className="tile">
          <div className="tile-label">Done</div>
          <div className="tile-value" data-testid="tile-done">{doneCount}</div>
        </div>
      </div>

      {error && (
        <div className="banner banner-error" data-testid="dashboard-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={addTodo} className="add-row" data-testid="add-todo-form" noValidate>
        <input
          type="text"
          placeholder="Add a todo…"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          data-testid="new-todo-input"
          maxLength={200}
        />
        <input
          type="date"
          value={newDueDate}
          onChange={(e) => setNewDueDate(e.target.value)}
          data-testid="new-todo-due-date"
          aria-label="Due date (optional)"
        />
        <button
          type="submit"
          className="btn"
          data-testid="add-todo-submit"
          disabled={busy}
        >
          Add
        </button>
      </form>

      {todos.length === 0 ? (
        <div className="empty" data-testid="todos-empty">
          No todos yet. Add one above to get started.
        </div>
      ) : (
        <ul className="todo-list" data-testid="todo-list">
          {todos.map((t) => {
            const today = new Date().toISOString().slice(0, 10);
            // BUG: missing `!t.done &&` — completed todos with a past due date
            // still display the Overdue badge.
            const isOverdue = !!t.dueDate && t.dueDate < today;
            return (
            <li
              key={t.id}
              className={`todo-item ${t.done ? 'done' : ''}`}
              data-testid={`todo-item-${t.id}`}
              data-state={t.done ? 'done' : 'open'}
            >
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggleTodo(t)}
                data-testid={`todo-toggle-${t.id}`}
                aria-label={`Mark "${t.text}" as ${t.done ? 'open' : 'done'}`}
              />
              <span className="todo-text" data-testid={`todo-text-${t.id}`}>{t.text}</span>
              {t.dueDate && (
                <span className="todo-due" data-testid={`todo-due-${t.id}`}>
                  Due {t.dueDate}
                </span>
              )}
              {isOverdue && (
                <span className="badge badge-overdue" data-testid={`todo-overdue-${t.id}`}>
                  Overdue
                </span>
              )}
              <span className="todo-meta">
                {new Date(t.createdAt).toLocaleDateString()}
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setPendingDeleteId(t.id)}
                data-testid={`todo-delete-${t.id}`}
              >
                Delete
              </button>
            </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
