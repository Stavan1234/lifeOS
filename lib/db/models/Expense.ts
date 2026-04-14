// lib/db/models/Expense.ts
import mongoose from 'mongoose';

const ExpenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank', 'upi'],
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
);

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
