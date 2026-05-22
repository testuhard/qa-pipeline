import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getCurrentUser } from '@/lib/session';

type Ctx = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { text?: string; done?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const patch: { text?: string; done?: boolean } = {};
  if (typeof body.done === 'boolean') patch.done = body.done;
  if (typeof body.text === 'string') {
    const text = body.text.trim();
    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }
    if (text.length > 200) {
      return NextResponse.json(
        { error: 'Text must be 200 characters or fewer' },
        { status: 400 }
      );
    }
    patch.text = text;
  }

  const todo = store.updateTodo(params.id, patch);
  if (!todo) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ todo });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const user = getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const ok = store.deleteTodo(params.id);
  if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
