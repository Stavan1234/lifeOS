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

// Recharts uses browser APIs — load chart client-side only
const ExpenseCharts = dynamic(() => import('@/components/expenses/ExpenseCharts'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex flex-col gap-5">
      {[0, 1].map((i) => (
        <div
          key={i}
          className="flex-1 bg-white/60 rounded-2xl border border-[var(--color-border)] animate-pulse min-h-[240px]"
        />
      ))}
    </div>
  ),
});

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

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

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
      setActiveTab('overview'); // Optional: switch back to overview or transactions
    }
  };

  // Aggregates — memoised to avoid re-computation on every render
  const { totalIncome, totalExpense, balance, filtered, counts } = useMemo(() => {
    const totalIncome = expenses
      .filter((e) => e.type === 'income')
      .reduce((s, e) => s + e.amount, 0);

    const totalExpense = expenses
      .filter((e) => e.type === 'expense')
      .reduce((s, e) => s + e.amount, 0);

    const balance = totalIncome - totalExpense;

    const filtered =
      filter === 'all' ? expenses : expenses.filter((e) => e.type === filter);

    const counts = {
      all: expenses.length,
      income: expenses.filter((e) => e.type === 'income').length,
      expense: expenses.filter((e) => e.type === 'expense').length,
    };

    return { totalIncome, totalExpense, balance, filtered, counts };
  }, [expenses, filter]);

  return (
    <div className="min-h-screen pb-20 font-sans bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-5xl mx-auto space-y-8 px-4 md:px-6 pt-8">

        {/* ── Page Header & Tabs ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10 pt-2">
          <div>
            <div className="inline-flex items-center gap-3 mb-2">
              <span className="text-3xl drop-shadow-sm">💰</span>
              <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
                Expenses
              </h1>
            </div>
            <p className="text-base text-gray-500 font-medium pl-1">
              Track your income, spending, and financial health
            </p>
          </div>

          {/* Pill Tabs Container */}
          <div className="bg-gray-100 p-1.5 rounded-xl border border-gray-200 shadow-sm inline-flex items-center self-start md:self-auto relative">
            <TabButton 
              active={activeTab === 'overview'} 
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </TabButton>
            <TabButton 
              active={activeTab === 'add'} 
              onClick={() => setActiveTab('add')}
            >
              + Add Record
            </TabButton>
            <TabButton 
              active={activeTab === 'transactions'} 
              onClick={() => setActiveTab('transactions')}
            >
              Transactions
            </TabButton>
          </div>
        </div>

        {/* ── Tab Content Area ── */}
        <div className="relative relative w-full pt-2">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15, transition: { duration: 0.2 } }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="space-y-6"
              >
                {/* Summary Cards */}
                <SummaryCards totalIncome={totalIncome} totalExpense={totalExpense} balance={balance} />
                
                {/* Charts */}
                <div className="w-full">
                  {!loading && expenses.length > 0 ? (
                    <ExpenseCharts expenses={expenses} />
                  ) : (
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-12 text-center">
                      <span className="text-5xl mb-4 inline-block">📊</span>
                      <p className="text-xl font-bold text-gray-900">No data yet</p>
                      <p className="text-base text-gray-500 mt-2">
                        Add some transactions to see your insights.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'add' && (
              <motion.div
                key="add"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15, transition: { duration: 0.2 } }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="max-w-2xl mx-auto"
              >
                <ExpenseForm onSubmit={handleAddExpense} />
              </motion.div>
            )}

            {activeTab === 'transactions' && (
              <motion.div
                key="transactions"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15, transition: { duration: 0.2 } }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <div
                  className="bg-white rounded-2xl border border-gray-200 shadow-md p-6 md:p-8 space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <span>🧾</span> Transaction History
                      </h2>
                      <p className="text-base text-gray-500 mt-1 font-medium">
                        {expenses.length} transaction{expenses.length !== 1 ? 's' : ''} in total
                      </p>
                    </div>
                    <ExpenseFilters active={filter} onChange={setFilter} counts={counts} />
                  </div>

                  <div className="h-px bg-gray-200" />

                  {loading ? (
                    <div className="flex items-center justify-center py-24">
                      <div className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : error ? (
                    <div className="flex flex-col items-center py-20 gap-4 text-center">
                      <span className="text-5xl">⚠️</span>
                      <p className="text-sm text-orange-500 font-semibold">{error}</p>
                      <button
                        onClick={fetchExpenses}
                        className="text-sm text-[var(--color-primary)] underline underline-offset-2 hover:opacity-80 transition-opacity"
                      >
                        Try again
                      </button>
                    </div>
                  ) : (
                    <div className="animate-in fade-in duration-500">
                      <ExpenseList expenses={filtered} />
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Reusable tab button logic
function TabButton({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-6 py-3 text-base font-bold rounded-lg transition-colors duration-200 z-10 ${
        active ? 'text-white' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
      }`}
    >
      {active && (
        <motion.div
          layoutId="tabBubble"
          className="absolute inset-0 bg-[#3FA193] rounded-lg -z-10 shadow-md"
          transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
        />
      )}
      {children}
    </button>
  );
}

