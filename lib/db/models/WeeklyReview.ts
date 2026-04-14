import mongoose, { Document, Model } from 'mongoose';

export interface IWeeklyReview extends Document {
  userId: mongoose.Types.ObjectId;
  weekStart: Date;
  reflections?: string;
  insights?: string[];
  quadrantHours?: {
    Q1?: number;
    Q2?: number;
    Q3?: number;
    Q4?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const WeeklyReviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  weekStart: {
    type: Date,
    required: true,
  },
  reflections: String,
  insights: [String],
  quadrantHours: {
    Q1: Number,
    Q2: Number,
    Q3: Number,
    Q4: Number,
  }
}, {
  timestamps: true,
});

export default (mongoose.models.WeeklyReview as Model<IWeeklyReview>) || mongoose.model<IWeeklyReview>('WeeklyReview', WeeklyReviewSchema);
