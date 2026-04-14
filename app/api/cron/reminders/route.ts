import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Reminder } from '@/lib/db/models/Reminder';
import { generateVibeMessage } from '@/lib/messageGenerator';
import { sendWebPushNotification, sendEmailNotification } from '@/lib/notifications';
import { User } from '@/lib/db/models/User';

// Secure the route with a cron secret in production
const CRON_SECRET = process.env.CRON_SECRET;

export async function GET(req: Request) {
  try {
    // 1. Authenticate the cron request
    const authHeader = req.headers.get('authorization');
    if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    const now = new Date();
    // 5 minutes ago to prevent duplicate sends if cron overlaps occasionally
    const fiveMinsAgo = new Date(now.getTime() - 5 * 60 * 1000);

    // 2. Fetch active reminders due now
    const dueReminders = await Reminder.find({
      status: 'active',
      scheduledFor: { $lte: now },
      $or: [
        { lastSentAt: { $exists: false } },
        { lastSentAt: { $lt: fiveMinsAgo } } // Must have waited at least 5 mins
      ]
    }).populate('userId', 'email pushSubscription'); // Adjust pushSubscription to match your User schema

    if (!dueReminders.length) {
      return NextResponse.json({ ok: true, message: 'No due reminders' });
    }

    for (const reminder of dueReminders) {
      const user = reminder.userId as any; // Type-cast based on populated User
      
      if (!user) {
        // Orphaned reminder
        await Reminder.findByIdAndUpdate(reminder._id, { status: 'cancelled' });
        continue;
      }

      // STUB: Verify Module Completion
      // Here you would query your Task/Habit/Expense model.
      // Example:
      // const targetModule = await ModuleModel.findById(reminder.moduleId);
      // if (targetModule.isCompleted) {
      //   await Reminder.findByIdAndUpdate(reminder._id, { status: 'completed' });
      //   continue;
      // }
      // Assuming it's NOT completed for now:

      const moduleName = 'Your Task'; // STUB: Should fetch from targetModule

      // 3. Check time since last sent if repeatCount > 0
      // Escalation rule: 15 minutes after the first message
      if (reminder.lastSentAt) {
        const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);
        if (reminder.lastSentAt >= fifteenMinsAgo) {
          // Wait longer to escalate
          continue;
        }
        // Past 15 minutes, we can increment repeatCount
        reminder.repeatCount += 1;
      }

      // 4. Generate Message
      const message = generateVibeMessage(
        reminder.moduleType,
        moduleName,
        reminder.vibeSnapshot,
        reminder.repeatCount
      );

      // 5. Send Notifications based on repeatCount and channels
      if (reminder.deliveryChannels.push && user.pushSubscription) {
        await sendWebPushNotification(user._id, user.pushSubscription, message);
      }

      // Email Escalation
      if (reminder.repeatCount >= 3 && reminder.deliveryChannels.email && user.email) {
        await sendEmailNotification(user._id, user.email, message);
      }

      // 6. Update Reminder Record
      reminder.lastSentAt = new Date();
      await reminder.save();
    }

    return NextResponse.json({ ok: true, processed: dueReminders.length });

  } catch (error) {
    console.error('CRON Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
