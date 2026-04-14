import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Notification } from '@/lib/db/models/Notification';
import { auth } from '@/auth';

export async function GET(req: Request) {
  try {
    const session = await auth();
    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    // Fetch the 50 most recent notifications for the user
    const notifications = await Notification.find({ userId: session.user.id })
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ ok: true, notifications });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
