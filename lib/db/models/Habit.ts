import mongoose, { Document, Model } from 'mongoose';

export interface IHabit extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  identityAnchor?: string;
  importance?: number;
  urgency?: number;
  duration?: '<15min' | '15-60min' | '>1hr';
  cue?: string;
  cueType?: 'afterHabit' | 'time' | 'location';
  temptationBundle?: string;
  tinyVersion?: string;
  rewardPreference?: string;
  timeOfDay?: string;
  location?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HabitSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  identityAnchor: String,
  importance: {
    type: Number,
    min: 1,
    max: 5,
  },
  urgency: {
    type: Number,
    min: 1,
    max: 5,
  },
  duration: {
    type: String,
    enum: ['<15min', '15-60min', '>1hr'],
  },
  cue: String,
  cueType: {
    type: String,
    enum: ['afterHabit', 'time', 'location'],
  },
  temptationBundle: String,
  tinyVersion: String,
  rewardPreference: String,
  timeOfDay: String,
  location: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true,
});

export default (mongoose.models.Habit as Model<IHabit>) || mongoose.model<IHabit>('Habit', HabitSchema);
