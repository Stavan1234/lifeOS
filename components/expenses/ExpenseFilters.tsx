// components/expenses/ExpenseFilters.tsx
'use client';

export type FilterType = 'all' | 'income' | 'expense';

interface ExpenseFiltersProps {
  active: FilterType;
  onChange: (filter: FilterType) => void;
  counts: { all: number; income: number; expense: number };
}

const TABS: { value: FilterType; label: string; emoji: string }[] = [
  { value: 'all', label: 'All', emoji: '📋' },
  { value: 'income', label: 'Income', emoji: '↑' },
  { value: 'expense', label: 'Expense', emoji: '↓' },
];

export default function ExpenseFilters({ active, onChange, counts }: ExpenseFiltersProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {TABS.map((tab) => {
        const isActive = active === tab.value;
        const activeClass =
          tab.value === 'income'
            ? 'bg-emerald-500 text-white border-emerald-500'
            : tab.value === 'expense'
            ? 'bg-rose-500 text-white border-rose-500'
            : 'bg-blue-600 text-white border-blue-600';

        return (
          <button
            key={tab.value}
            id={`filter-${tab.value}`}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border transition-all duration-200 hover:scale-105 active:scale-95 ${
              isActive
                ? activeClass
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <span>{tab.emoji}</span>
            <span>{tab.label}</span>
            <span
              className={`text-xs font-bold rounded-md px-2 py-0.5 ${
                isActive
                  ? 'bg-white/25 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {counts[tab.value]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
