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
  bank: '🏦 Bank',
  upi: '📱 UPI',
};

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center select-none px-6">
      <div className="text-5xl mb-3">💸</div>
      <p className="text-base font-bold text-gray-900 mb-1">No transactions yet</p>
      <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
        Use the &quot;+ Add Record&quot; tab to record your first income or expense.
      </p>
    </div>
  );
}

export default function ExpenseList({ expenses }: ExpenseListProps) {
  if (expenses.length === 0) return <EmptyState />;

  return (
    <ul>
      {expenses.map((expense, idx) => {
        const isIncome = expense.type === 'income';
        const icon = CATEGORY_ICONS[expense.category] ?? '📦';
        const dateStr = new Date(expense.timestamp).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

        return (
          <li
            key={expense._id}
            className={`flex items-center gap-4 px-5 py-3.5 transition-all duration-150 hover:bg-gray-50 group ${
              idx !== 0 ? 'border-t border-gray-100' : ''
            }`}
          >
            {/* Icon */}
            <div
              className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xl ${
                isIncome ? 'bg-emerald-100' : 'bg-orange-100'
              }`}
            >
              {icon}
            </div>

            {/* Label + meta */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-900 truncate leading-tight">{expense.label}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs text-gray-500 font-medium">{dateStr}</span>
                <span className="text-gray-300">·</span>
                <span className="text-xs font-semibold text-gray-500">{PAYMENT_LABELS[expense.paymentMethod]}</span>
              </div>
            </div>

            {/* Category badge */}
            <span className="hidden sm:inline-flex shrink-0 text-xs font-bold text-gray-600 bg-gray-100 rounded-lg px-2.5 py-1">
              {expense.category}
            </span>

            {/* Amount */}
            <div className="shrink-0 text-right min-w-[90px]">
              <p
                className={`text-base font-extrabold ${
                  isIncome ? 'text-emerald-600' : 'text-orange-600'
                }`}
              >
                {isIncome ? '+' : '-'}₹{expense.amount.toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-xs text-gray-400 capitalize font-semibold">{expense.type}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
