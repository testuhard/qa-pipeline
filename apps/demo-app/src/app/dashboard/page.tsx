import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { store } from '@/lib/store';
import { Dashboard } from './dashboard';
import { LogoutButton } from './logout-button';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const todos = store.listTodos();

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand"><span className="dot" />Ledger</div>
        <div className="user-area">
          <span data-testid="current-user">{user.name}</span>
          <LogoutButton />
        </div>
      </header>
      <main className="container">
        <Dashboard initialTodos={todos} />
      </main>
      <footer className="footer">
        qa-pipeline demo · system under test
      </footer>
    </div>
  );
}
