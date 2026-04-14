import mongoose, { Document, Model } from 'mongoose';

export interface IHabitLog extends Document {
  userId: mongoose.Types.ObjectId;
  habitId: mongoose.Types.ObjectId;
  date: Date;
  completedAt: Date;
  wasTinyVersion: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HabitLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  habitId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
  wasTinyVersion: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
});

export default (mongoose.models.HabitLog as Model<IHabitLog>) || mongoose.model<IHabitLog>('HabitLog', HabitLogSchema);
