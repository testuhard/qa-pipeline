import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getCurrentUser } from '@/lib/session';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { text?: string; done?: boolean; dueDate?: string | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const patch: { text?: string; done?: boolean; dueDate?: string | null } = {};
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
  if (body.dueDate === null) {
    patch.dueDate = null;
  } else if (typeof body.dueDate === 'string') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
      return NextResponse.json({ error: 'dueDate must be YYYY-MM-DD' }, { status: 400 });
    }
    patch.dueDate = body.dueDate;
  }

  const todo = store.updateTodo((await params).id, patch);
  if (!todo) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ todo });
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const ok = store.deleteTodo((await params).id);
  if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
