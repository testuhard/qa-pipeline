import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { LoginForm } from './login-form';

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/dashboard');
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand"><span className="dot" />Ledger</div>
      </header>
      <div className="hero">
        <div className="hero-card">
          <div className="hero-eyebrow">qa-pipeline demo</div>
          <h1 className="hero-title">Sign in to <em>Ledger</em></h1>
          <p className="hero-sub">A small backoffice app used as the system under test.</p>
          <LoginForm />
          <div className="hero-hint" data-testid="login-hint">
            Demo account: <code>demo@qa-pipeline.dev</code> / <code>pipeline123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
