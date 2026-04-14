import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Reminder } from '@/lib/db/models/Reminder';
import { auth } from '@/auth';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, moduleType, moduleId, scheduledFor, vibeSnapshot, deliveryChannels } = body;

    if (!moduleType || !moduleId || !scheduledFor || !vibeSnapshot) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await connectToDatabase();

    const newReminder = await Reminder.create({
      userId: session.user.id,
      title,
      moduleType,
      moduleId,
      scheduledFor: new Date(scheduledFor),
      vibeSnapshot,
      deliveryChannels: deliveryChannels || { push: true, email: false }
    });

    return NextResponse.json({ ok: true, reminder: newReminder });

  } catch (error) {
    console.error('Error creating reminder:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
