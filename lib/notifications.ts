import webpush from 'web-push';
import { Notification } from './db/models/Notification';
import mongoose from 'mongoose';

// Ensure you have these environment variables set in .env.local:
// VAPID_PUBLIC_KEY
// VAPID_PRIVATE_KEY
// NEXT_PUBLIC_CONTACT_EMAIL (for web-push mailto)
const vapidPublicKey = process.env.VAPID_PUBLIC_KEY || '';
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || '';
const subjectInfo = process.env.NEXT_PUBLIC_CONTACT_EMAIL ? `mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}` : 'mailto:test@example.com';

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    subjectInfo,
    vapidPublicKey,
    vapidPrivateKey
  );
} else {
  console.warn('VAPID keys are missing. Web push notifications will not work.');
}

/**
 * Sends a web push notification via web-push and logs it in the database.
 */
export async function sendWebPushNotification(
  userId: string | mongoose.Types.ObjectId,
  subscriptionPath: string | any, // You would pull the user's PushSubscription JSON from the DB
  payload: { title: string; body: string }
) {
  try {
    // 1. Send push (if subscription exists)
    if (subscriptionPath) {
      await webpush.sendNotification(
        subscriptionPath,
        JSON.stringify(payload)
      );
    }

    // 2. Log in DB
    await Notification.create({
      userId,
      message: `${payload.title} - ${payload.body}`,
      type: 'push',
      read: false,
    });
  } catch (error) {
    console.error('Error sending push notification:', error);
  }
}

/**
 * Stub for sending email notification.
 */
export async function sendEmailNotification(
  userId: string | mongoose.Types.ObjectId,
  userEmail: string,
  payload: { title: string; body: string }
) {
  try {
    console.log(`[STUB EMAIL] Sending email to ${userEmail} with title: ${payload.title}`);
    
    // 1. Send email via Resend/Nodemailer here
    // await resend.emails.send({ ... })

    // 2. Log in DB
    await Notification.create({
      userId,
      message: `Email Sent: ${payload.title}`,
      type: 'email',
      read: false,
    });
  } catch (error) {
    console.error('Error sending email notification:', error);
  }
}
