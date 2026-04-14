import mongoose, { Schema, Document } from 'mongoose';

export interface IReminder extends Document {
  userId: mongoose.Types.ObjectId;
  title?: string;
  moduleType: 'task' | 'habit' | 'expense';
  moduleId: mongoose.Types.ObjectId;
  scheduledFor: Date;
  status: 'active' | 'completed' | 'cancelled';
  repeatCount: number;
  lastSentAt?: Date;
  vibeSnapshot: 'beast' | 'chill' | 'low';
  deliveryChannels: {
    push: boolean;
    email: boolean;
  };
}

const ReminderSchema = new Schema<IReminder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String },
    moduleType: { type: String, enum: ['task', 'habit', 'expense'], required: true },
    moduleId: { type: Schema.Types.ObjectId, required: true },
    scheduledFor: { type: Date, required: true },
    status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
    repeatCount: { type: Number, default: 0 },
    lastSentAt: { type: Date },
    vibeSnapshot: { type: String, enum: ['beast', 'chill', 'low'], required: true },
    deliveryChannels: {
      push: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

// Indexes to speed up cron jobs
ReminderSchema.index({ scheduledFor: 1, status: 1 });
ReminderSchema.index({ userId: 1, status: 1 });

export const Reminder = mongoose.models.Reminder || mongoose.model<IReminder>('Reminder', ReminderSchema);
