import { cookies } from 'next/headers';
import { store, type User } from './store';

export const SESSION_COOKIE = 'qa_session';

export function getCurrentUser(): User | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = store.findSession(token);
  if (!session) return null;
  return store.findUser(session.userId) ?? null;
}
