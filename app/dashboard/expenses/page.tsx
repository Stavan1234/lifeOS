// app/dashboard/expenses/page.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'motion/react';
import ExpenseForm, { type ExpenseFormData } from '@/components/expenses/ExpenseForm';
import ExpenseList, { type Expense } from '@/components/expenses/ExpenseList';
import SummaryCards from '@/components/expenses/SummaryCards';
import ExpenseFilters, { type FilterType } from '@/components/expenses/ExpenseFilters';

type Tab = 'overview' | 'add' | 'transactions';

const ExpenseCharts = dynamic(() => import('@/components/expenses/ExpenseCharts'), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {[0, 1].map((i) => (
        <div key={i} className="bg-gray-100 rounded-xl border border-gray-200 animate-pulse h-[300px]" />
      ))}
    </div>
  ),
});

function exportCSV(expenses: Expense[]) {
  const headers = ['Label', 'Amount', 'Type', 'Category', 'Payment Method', 'Date'];
  const rows = expenses.map((e) => [
    `"${e.label.replace(/"/g, '""')}"`,
    e.amount,
    e.type,
    e.category,
    e.paymentMethod,
    new Date(e.timestamp).toLocaleDateString('en-IN'),
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExpensesPage() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/expenses');
      if (!res.ok) throw new Error('Failed to fetch');
      const data: Expense[] = await res.json();
      setExpenses(data);
    } catch {
      setError('Could not load transactions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleAddExpense = async (formData: ExpenseFormData) => {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        label: formData.label,
        amount: Number(formData.amount),
        type: formData.type,
        category: formData.category,
        paymentMethod: formData.paymentMethod,
        timestamp: formData.date
          ? new Date(formData.date).toISOString()
          : new Date().toISOString(),
      }),
    });
    if (res.ok) {
      await fetchExpenses();
      setActiveTab('transactions');
    }
  };

  const { totalIncome, totalExpense, balance, filtered, counts } = useMemo(() => {
    const totalIncome = expenses.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);
    const totalExpense = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const balance = totalIncome - totalExpense;
    const filtered = filter === 'all' ? expenses : expenses.filter((e) => e.type === filter);
    const counts = {
      all: expenses.length,
      income: expenses.filter((e) => e.type === 'income').length,
      expense: expenses.filter((e) => e.type === 'expense').length,
    };
    return { totalIncome, totalExpense, balance, filtered, counts };
  }, [expenses, filter]);

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'add', label: '+ Add Record' },
    { id: 'transactions', label: 'Transactions' },
  ];

  return (
    <div className="min-h-screen pb-16 font-sans bg-gray-50/80">
      {/* ── Top bar: header + tabs ── */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          {/* Header row */}
          <div className="flex items-center justify-between pt-5 pb-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">💰</span>
              <div>
                <h1 className="text-xl font-extrabold text-gray-900 tracking-tight leading-none">Expenses</h1>
                <p className="text-xs text-gray-500 mt-0.5 font-medium">Track income, spending &amp; financial health</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 rounded-lg px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              {expenses.length} transaction{expenses.length !== 1 ? 's' : ''}
            </div>
          </div>
          {/* Tab bar */}
          <div className="flex items-end gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-5 py-2.5 text-sm font-bold rounded-t-lg transition-all duration-200 border-b-2 ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-blue-600 bg-blue-50'
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="tabUnderline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Content ── */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="space-y-5"
            >
              <SummaryCards totalIncome={totalIncome} totalExpense={totalExpense} balance={balance} />
              <div className="w-full">
                {!loading && expenses.length > 0 ? (
                  <ExpenseCharts expenses={expenses} />
                ) : loading ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {[0, 1].map((i) => (
                      <div key={i} className="bg-white rounded-xl border border-gray-200 animate-pulse h-[300px]" />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-10 text-center">
                    <span className="text-5xl inline-block mb-3">📊</span>
                    <p className="text-lg font-bold text-gray-900">No data yet</p>
                    <p className="text-sm text-gray-500 mt-1">Add transactions to see your insights.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'add' && (
            <motion.div
              key="add"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="max-w-2xl mx-auto"
            >
              <ExpenseForm onSubmit={handleAddExpense} />
            </motion.div>
          )}

          {activeTab === 'transactions' && (
            <motion.div
              key="transactions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-5 py-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🧾</span>
                    <div>
                      <h2 className="text-base font-bold text-gray-900 leading-none">Transaction History</h2>
                      <p className="text-xs text-gray-500 mt-0.5 font-medium">
                        {filtered.length} of {expenses.length} transaction{expenses.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <ExpenseFilters active={filter} onChange={setFilter} counts={counts} />
                    {filtered.length > 0 && (
                      <button
                        onClick={() => exportCSV(filtered)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-bold transition-all duration-200 hover:scale-105 hover:bg-blue-700 active:scale-95 shadow-sm"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Export CSV
                      </button>
                    )}
                  </div>
                </div>

                {/* Content */}
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="w-7 h-7 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center py-16 gap-3 text-center px-6">
                    <span className="text-4xl">⚠️</span>
                    <p className="text-sm text-rose-500 font-semibold">{error}</p>
                    <button
                      onClick={fetchExpenses}
                      className="text-sm font-bold text-blue-600 underline underline-offset-2 hover:opacity-75 transition-opacity"
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    <ExpenseList expenses={filtered} />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
