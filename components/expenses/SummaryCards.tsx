// components/expenses/SummaryCards.tsx
'use client';

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

function fmt(n: number) {
  return n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function BalanceIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M2 12l10 5 10-5" />
    </svg>
  );
}

function IncomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

function ExpenseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  );
}

export default function SummaryCards({ totalIncome, totalExpense, balance }: SummaryCardsProps) {
  const isPositive = balance >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

      {/* Net Balance */}
      <div
        className={`relative overflow-hidden rounded-2xl p-6 shadow-md border hover:shadow-lg transition-all duration-200 hover:-translate-y-1 ${
          isPositive
            ? 'bg-emerald-600 text-white border-emerald-700'
            : 'bg-rose-600 text-white border-rose-700'
        }`}
      >
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/20 -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full bg-white/20 translate-y-6 -translate-x-6" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <BalanceIcon />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest bg-white/20 rounded-full px-3 py-1">
              {isPositive ? 'Surplus' : 'Deficit'}
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80 mb-1">
            Net Balance
          </p>
          <p className="text-3xl font-extrabold tracking-tight mb-1">
            {isPositive ? '+' : '-'}₹{fmt(Math.abs(balance))}
          </p>
          <p className="text-xs opacity-70">income − expenses</p>
        </div>
      </div>

      {/* Income */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-emerald-50 -translate-y-6 translate-x-6" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
              <IncomeIcon />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest bg-emerald-100 text-emerald-800 rounded-full px-3 py-1">
              Credited
            </span>
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">
            Total Income
          </p>
          <p className="text-3xl font-extrabold tracking-tight text-emerald-600 mb-1">
            +₹{fmt(totalIncome)}
          </p>
          <p className="text-sm text-gray-500 font-medium">all income sources</p>
        </div>
      </div>

      {/* Expenses */}
      <div className="relative overflow-hidden rounded-2xl p-6 bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
        <div className="absolute top-0 right-0 w-28 h-28 rounded-full bg-orange-50 -translate-y-6 translate-x-6" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center text-orange-600">
              <ExpenseIcon />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest bg-orange-100 text-orange-800 rounded-full px-3 py-1">
              Spent
            </span>
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1">
            Total Expenses
          </p>
          <p className="text-3xl font-extrabold tracking-tight text-orange-600 mb-1">
            -₹{fmt(totalExpense)}
          </p>
          <p className="text-sm text-gray-500 font-medium">all debited amounts</p>
        </div>
      </div>

    </div>
  );
}
