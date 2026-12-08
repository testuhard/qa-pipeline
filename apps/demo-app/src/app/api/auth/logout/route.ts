import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { store } from '@/lib/store';
import { SESSION_COOKIE } from '@/lib/session';

export async function POST() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) store.deleteSession(token);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 });
  return response;
}
