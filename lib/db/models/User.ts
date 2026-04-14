import mongoose, { Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  image?: string;
  hasCompletedTutorial: boolean;
  assessment?: {
    answers: number[];
    recommendedFocus: string;
  };
  identity?: {
    statement: string;
    avatarType: string;
  };
  streakData?: {
    currentStreak: number;
    longestStreak: number;
    lastLogDate?: Date;
  };
  badges?: {
    name: string;
    icon: string;
    earnedAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: false, // Optional for OAuth users
  },
  image: {
    type: String,
    required: false,
  },
  hasCompletedTutorial: {
    type: Boolean,
    default: false,
  },
  assessment: {
    answers: [{ type: Number }],
    recommendedFocus: String,
  },
  identity: {
    statement: String,
    avatarType: String,
  },
  streakData: {
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastLogDate: Date,
  },
  badges: [{
    name: String,
    icon: String,
    earnedAt: { type: Date, default: Date.now },
  }]
}, {
  timestamps: true,
});

export default (mongoose.models.User as Model<IUser>) || mongoose.model<IUser>('User', UserSchema);