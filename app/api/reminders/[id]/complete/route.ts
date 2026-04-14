import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Reminder } from '@/lib/db/models/Reminder';
import { auth } from '@/auth';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    
    if (!id) {
      return NextResponse.json({ error: 'Missing reminder ID' }, { status: 400 });
    }

    await connectToDatabase();

    const reminder = await Reminder.findOne({ _id: id, userId: session.user.id });

    if (!reminder) {
      return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });
    }

    // Set to completed
    reminder.status = 'completed';
    await reminder.save();

    return NextResponse.json({ ok: true, reminder });

  } catch (error) {
    console.error('Error completing reminder:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
