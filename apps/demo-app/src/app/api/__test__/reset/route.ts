import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

/**
 * Test-only endpoint. Resets the in-memory store to seed data.
 * Used by the e2e suite's global setup / teardown to keep runs isolated.
 *
 * In a real app this would be guarded by NODE_ENV !== 'production' or a feature flag.
 */
export async function POST() {
  store.reset();
  return NextResponse.json({ ok: true });
}
