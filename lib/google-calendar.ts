import { connectToDatabase } from '@/lib/db/mongodb';
import Task from '@/lib/db/models/Task';
import mongoose from 'mongoose';

export async function syncGoogleCalendar(userId: string, accessToken: string) {
  try {
    const timeMin = new Date().toISOString();
    const timeMax = new Date();
    timeMax.setDate(timeMax.getDate() + 7); // Fetch next 7 days

    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax.toISOString()}&singleEvents=true&orderBy=startTime`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!response.ok) throw new Error('Failed to fetch Google Calendar events');

    const data = await response.json();
    const events = data.items || [];

    await connectToDatabase();

    const taskOps = events.map((event: any) => {
      return {
        updateOne: {
          filter: { googleEventId: event.id },
          update: {
            $set: {
              userId: new mongoose.Types.ObjectId(userId),
              title: event.summary || 'Google Event',
              description: event.description || '',
              deadline: event.start.dateTime || event.start.date,
              isGoogleEvent: true,
              priority: 'low', // Default for calendar events
              status: 'pending',
            },
          },
          upsert: true,
        },
      };
    });

    if (taskOps.length > 0) {
      await Task.bulkWrite(taskOps);
    }

    return { success: true, count: events.length };
  } catch (error) {
    console.error('Sync Error:', error);
    return { success: false, error };
  }
}
