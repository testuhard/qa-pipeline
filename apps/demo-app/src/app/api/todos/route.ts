import { NextRequest, NextResponse } from 'next/server';
import { store } from '@/lib/store';
import { getCurrentUser } from '@/lib/session';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ todos: store.listTodos() });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { text?: string; dueDate?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const text = (body.text ?? '').trim();
  if (!text) {
    return NextResponse.json({ error: 'Text is required' }, { status: 400 });
  }
  if (text.length > 200) {
    return NextResponse.json(
      { error: 'Text must be 200 characters or fewer' },
      { status: 400 }
    );
  }

  let dueDate: string | undefined;
  if (body.dueDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
      return NextResponse.json({ error: 'dueDate must be YYYY-MM-DD' }, { status: 400 });
    }
    dueDate = body.dueDate;
  }

  const todo = store.createTodo(text, dueDate);
  return NextResponse.json({ todo }, { status: 201 });
}
