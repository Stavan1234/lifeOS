// app/api/expenses/route.ts
import { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { connectToDatabase } from '@/lib/db/mongodb';
import Expense from '@/lib/db/models/Expense';

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectToDatabase();

  const expenses = await Expense.find({ userId: (session.user as { id: string }).id }).sort({ timestamp: -1 });
  return Response.json(expenses);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { label, amount, type, category, paymentMethod, timestamp } = body;

  if (!label || !amount || !type || !category || !paymentMethod) {
    return Response.json({ error: 'All fields are required' }, { status: 400 });
  }

  if (!['income', 'expense'].includes(type)) {
    return Response.json({ error: 'Invalid type' }, { status: 400 });
  }

  if (!['cash', 'bank', 'upi'].includes(paymentMethod)) {
    return Response.json({ error: 'Invalid payment method' }, { status: 400 });
  }

  await connectToDatabase();

  const expense = await Expense.create({
    userId: (session.user as { id: string }).id,
    label,
    amount: Number(amount),
    type,
    category,
    paymentMethod,
    timestamp: timestamp ? new Date(timestamp) : new Date(),
  });

  return Response.json(expense, { status: 201 });
}
