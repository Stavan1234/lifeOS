// components/expenses/ExpenseList.tsx
'use client';

export interface Expense {
  _id: string;
  label: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  paymentMethod: 'cash' | 'bank' | 'upi';
  timestamp: string;
}

interface ExpenseListProps {
  expenses: Expense[];
}

const CATEGORY_ICONS: Record<string, string> = {
  'Food & Dining': '🍽️',
  Transport: '🚗',
  Shopping: '🛍️',
  Entertainment: '🎬',
  Health: '🏥',
  Utilities: '💡',
  Rent: '🏠',
  Salary: '💼',
  Freelance: '💻',
  Investment: '📈',
  Other: '📦',
};

const PAYMENT_LABELS: Record<string, string> = {
  cash: '💵 Cash',
  bank: '🏦 Bank Transfer',
  upi: '📱 UPI',
};

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center select-none bg-white rounded-2xl border border-gray-200">
      <div className="text-6xl mb-4">💸</div>
      <p className="text-xl font-bold text-gray-900 mb-2">
        No transactions yet
      </p>
      <p className="text-base text-gray-500 max-w-sm leading-relaxed">
        Add your first income or expense using the "Add Record" tab to start tracking your finances.
      </p>
    </div>
  );
}

export default function ExpenseList({ expenses }: ExpenseListProps) {
  if (expenses.length === 0) return <EmptyState />;

  return (
    <ul className="space-y-3">
      {expenses.map((expense) => {
        const isIncome = expense.type === 'income';
        const icon = CATEGORY_ICONS[expense.category] ?? '📦';
        const dateStr = new Date(expense.timestamp).toLocaleDateString('en-IN', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

        return (
          <li
            key={expense._id}
            className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 hover:border-gray-300 hover:bg-gray-50"
          >
            {/* Category icon bubble */}
            <div
              className={`shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center text-3xl ${
                isIncome ? 'bg-emerald-100' : 'bg-orange-100'
              }`}
            >
              {icon}
            </div>

            {/* Main text */}
            <div className="flex-1 min-w-0">
              <p className="text-lg font-bold text-gray-900 truncate leading-tight">
                {expense.label}
              </p>
              <p className="text-sm font-medium text-gray-500 mt-1">
                {dateStr}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <span className="text-xs font-bold text-gray-600 bg-gray-100 rounded-lg px-2.5 py-1">
                  {expense.category}
                </span>
                <span className="text-xs font-bold text-gray-500">
                  {PAYMENT_LABELS[expense.paymentMethod]}
                </span>
              </div>
            </div>

            {/* Amount — right aligned */}
            <div className="shrink-0 text-right">
              <p
                className={`text-2xl font-extrabold ${
                  isIncome ? 'text-emerald-600' : 'text-orange-600'
                }`}
              >
                {isIncome ? '+' : '-'}₹{expense.amount.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-sm text-gray-500 mt-1 capitalize font-bold tracking-wide">
                {expense.type}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
