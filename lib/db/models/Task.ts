// lib/db/models/Task.ts
import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    deadline: { type: Date, default: () => new Date() }, // defaults to today
    isRecurring: { type: Boolean, default: false },
    recurrenceRule: { type: String, default: null }, // e.g. "daily", "weekly:mon,wed"
    tags: { type: [String], default: [] },
    completedAt: { type: Date, default: null },
    googleEventId: { type: String, unique: true, sparse: true },
    isGoogleEvent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);