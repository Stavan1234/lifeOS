import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongodb';
import Task from '@/lib/db/models/Task';
import mongoose from 'mongoose';

// GET /api/tasks — fetch all tasks for the logged-in user
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectToDatabase();

  // 🔄 Sync Google Calendar if available
  try {
    const db = mongoose.connection.db;
    const account = await db?.collection('accounts').findOne({ 
      userId: new mongoose.Types.ObjectId(session.user.id),
      provider: 'google'
    });

    if (account?.access_token) {
      const { syncGoogleCalendar } = await import('@/lib/google-calendar');
      await syncGoogleCalendar(session.user.id, account.access_token);
    }
  } catch (syncError) {
    console.error('Background sync failed:', syncError);
    // Continue anyway to show local tasks
  }

  const tasks = await Task.find({ userId: new mongoose.Types.ObjectId(session.user.id) })
    .sort({ status: 1, deadline: 1, createdAt: -1 })
    .lean();

  return NextResponse.json(tasks);
}

// POST /api/tasks — create a new task
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, priority, deadline, isRecurring, recurrenceRule, tags } = body;

  if (!title?.trim()) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }

  await connectToDatabase();

  const task = await Task.create({
    userId: new mongoose.Types.ObjectId(session.user.id),
    title: title.trim(),
    description: description || '',
    priority: priority || 'medium',
    deadline: deadline ? new Date(deadline) : new Date(),
    isRecurring: isRecurring || false,
    recurrenceRule: isRecurring ? recurrenceRule : null,
    tags: tags || [],
    status: 'pending',
  });

  return NextResponse.json(task, { status: 201 });
}

// PATCH /api/tasks — update a task (complete, edit)
export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: 'Task ID required' }, { status: 400 });
  }

  await connectToDatabase();

  if (updates.status === 'completed') {
    updates.completedAt = new Date();
  }
  if (updates.status === 'pending') {
    updates.completedAt = null;
  }

  const task = await Task.findOneAndUpdate(
    { _id: id, userId: new mongoose.Types.ObjectId(session.user.id) },
    { $set: updates },
    { new: true }
  );

  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  return NextResponse.json(task);
}

// DELETE /api/tasks — delete a task
export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'Task ID required' }, { status: 400 });
  }

  await connectToDatabase();

  const task = await Task.findOneAndDelete({
    _id: id,
    userId: new mongoose.Types.ObjectId(session.user.id),
  });

  if (!task) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
