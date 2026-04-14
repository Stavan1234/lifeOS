// components/expenses/ExpenseForm.tsx
'use client';

import { useState } from 'react';

export interface ExpenseFormData {
  label: string;
  amount: string;
  type: 'income' | 'expense';
  category: string;
  paymentMethod: 'cash' | 'bank' | 'upi';
  date: string;
}

interface ExpenseFormProps {
  onSubmit: (data: ExpenseFormData) => Promise<void>;
}

const CATEGORIES = [
  { label: 'Food & Dining', emoji: '🍽️' },
  { label: 'Transport', emoji: '🚗' },
  { label: 'Shopping', emoji: '🛍️' },
  { label: 'Entertainment', emoji: '🎬' },
  { label: 'Health', emoji: '🏥' },
  { label: 'Utilities', emoji: '💡' },
  { label: 'Rent', emoji: '🏠' },
  { label: 'Salary', emoji: '💼' },
  { label: 'Freelance', emoji: '💻' },
  { label: 'Investment', emoji: '📈' },
  { label: 'Other', emoji: '📦' },
];

const PAYMENT_OPTIONS = [
  { value: 'cash' as const, label: 'Cash', emoji: '💵' },
  { value: 'bank' as const, label: 'Bank Transfer', emoji: '🏦' },
  { value: 'upi' as const, label: 'UPI', emoji: '📱' },
];

const todayISO = () => new Date().toISOString().split('T')[0];

const defaultForm: ExpenseFormData = {
  label: '',
  amount: '',
  type: 'expense',
  category: 'Food & Dining',
  paymentMethod: 'cash',
  date: todayISO(),
};

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2"
    >
      {children}
    </label>
  );
}

export default function ExpenseForm({ onSubmit }: ExpenseFormProps) {
  const [form, setForm] = useState<ExpenseFormData>(defaultForm);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ label?: string; amount?: string }>({});

  const isIncome = form.type === 'income';

  const validate = (): boolean => {
    const e: { label?: string; amount?: string } = {};
    if (!form.label.trim()) e.label = 'Please enter a label';
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      e.amount = 'Please enter a valid amount greater than 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await onSubmit(form);
    setForm({ ...defaultForm, date: todayISO() });
    setErrors({});
    setLoading(false);
  };

  const inputCls =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-base text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all duration-200 hover:border-gray-300';

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 md:p-8 transition-all duration-200 hover:shadow-lg"
    >
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-gray-900">Add Transaction</h2>
      </div>

      <div className="space-y-5">
        {/* Row 1 — Type Toggle */}
        <div>
          <Label htmlFor="type-expense">Transaction Type</Label>
          <div className="grid grid-cols-2 gap-4">
            {(['expense', 'income'] as const).map((t) => {
              const active = form.type === t;
              return (
                <button
                  key={t}
                  type="button"
                  id={`type-${t}`}
                  onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className={`py-3.5 rounded-xl text-base font-bold transition-all duration-200 border-2 ${
                    active
                      ? t === 'income'
                        ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm hover:scale-105 active:scale-95'
                        : 'bg-rose-500 text-white border-rose-500 shadow-sm hover:scale-105 active:scale-95'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-400 hover:bg-gray-100'
                  }`}
                >
                  {t === 'income' ? '↑ Income' : '↓ Expense'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Row 2 — Amount */}
        <div>
          <Label htmlFor="expense-amount">Amount</Label>
          <div
            className={`flex items-center rounded-xl border-2 bg-white overflow-hidden transition-all duration-200 focus-within:shadow-sm ${
              errors.amount
                ? 'border-rose-500'
                : isIncome
                ? 'border-emerald-400 focus-within:border-emerald-500'
                : 'border-rose-400 focus-within:border-rose-500'
            }`}
          >
            <span
              className={`pl-5 text-2xl font-extrabold ${
                isIncome ? 'text-emerald-500' : 'text-rose-500'
              }`}
            >
              ₹
            </span>
            <input
              id="expense-amount"
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              className="flex-1 bg-transparent px-4 py-4 text-3xl font-extrabold text-gray-900 placeholder-gray-300 focus:outline-none"
            />
          </div>
          {errors.amount && (
            <p className="mt-2 text-xs text-rose-500 font-medium">{errors.amount}</p>
          )}
        </div>

        {/* Row 3 — Label */}
        <div>
          <Label htmlFor="expense-label">Description</Label>
          <input
            id="expense-label"
            type="text"
            placeholder="e.g. Grocery run, Monthly salary, Netflix..."
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            className={`${inputCls} ${errors.label ? 'border-rose-400' : ''}`}
          />
          {errors.label && (
            <p className="mt-2 text-xs text-rose-500 font-medium">{errors.label}</p>
          )}
        </div>

        {/* Row 4 — Category + Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="expense-category">Category</Label>
            <select
              id="expense-category"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className={inputCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c.label} value={c.label}>
                  {c.emoji}  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="expense-date">Date</Label>
            <input
              id="expense-date"
              type="date"
              value={form.date}
              max={todayISO()}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="pm-cash">Payment Method</Label>
          <div className="grid grid-cols-3 gap-4">
            {PAYMENT_OPTIONS.map((pm) => {
              const active = form.paymentMethod === pm.value;
              return (
                <button
                  key={pm.value}
                  type="button"
                  id={`pm-${pm.value}`}
                  onClick={() => setForm((f) => ({ ...f, paymentMethod: pm.value }))}
                  className={`flex flex-col items-center gap-2 py-4 rounded-xl text-sm font-bold border-2 transition-all duration-200 ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm hover:scale-105 active:scale-95'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-2xl">{pm.emoji}</span>
                  <span>{pm.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          id="expense-submit"
          className={`w-full py-4 mt-4 rounded-full text-white text-base font-bold tracking-wide transition-all duration-200 disabled:opacity-60 shadow-sm hover:shadow-lg hover:scale-105 active:scale-95 ${
            isIncome
              ? 'bg-emerald-500 hover:bg-emerald-600'
              : 'bg-rose-500 hover:bg-rose-600'
          }`}
        >
          {loading ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving…
            </span>
          ) : (
            `Add ${isIncome ? 'Income' : 'Expense'}`
          )}
        </button>
      </div>
    </form>
  );
}
