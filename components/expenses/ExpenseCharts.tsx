// components/expenses/ExpenseCharts.tsx
'use client';

import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import type { Expense } from './ExpenseList';

interface ExpenseChartsProps {
  expenses: Expense[];
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const PIE_COLORS = [
  '#84D2C5', '#FFB5A7', '#6BBBAE', '#FFD166', '#A8DADC',
  '#F4A261', '#E9C46A', '#2A9D8F', '#E76F51', '#264653', '#8ECAE6',
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomBarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-lg px-4 py-3 text-xs space-y-1">
      <p className="font-bold text-[var(--color-foreground)] mb-1">{label}</p>
      {payload.map((p: { name: string; value: number; fill: string }) => (
        <p key={p.name} style={{ color: p.fill }} className="font-semibold">
          {p.name}: ₹{p.value.toLocaleString('en-IN')}
        </p>
      ))}
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomPieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-white border border-[var(--color-border)] rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-bold text-[var(--color-foreground)]">{name}</p>
      <p className="text-[var(--color-muted)] mt-0.5">₹{value.toLocaleString('en-IN')}</p>
    </div>
  );
}

export default function ExpenseCharts({ expenses }: ExpenseChartsProps) {
  // --- Monthly bar data (last 6 months) ---
  const monthlyData = useMemo(() => {
    const now = new Date();
    const months: { month: string; Income: number; Expense: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        month: MONTH_SHORT[d.getMonth()],
        Income: 0,
        Expense: 0,
      });
    }

    expenses.forEach((e) => {
      const d = new Date(e.timestamp);
      const monthsAgo = (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth());
      if (monthsAgo >= 0 && monthsAgo < 6) {
        const idx = 5 - monthsAgo;
        if (e.type === 'income') months[idx].Income += e.amount;
        else months[idx].Expense += e.amount;
      }
    });

    return months;
  }, [expenses]);

  // --- Category pie data (expenses only) ---
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses
      .filter((e) => e.type === 'expense')
      .forEach((e) => {
        map[e.category] = (map[e.category] ?? 0) + e.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const hasData = expenses.length > 0;
  const hasCategoryData = categoryData.length > 0;

  if (!hasData) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      {/* Bar chart - Clean Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Monthly Overview</h3>
            <p className="text-sm font-medium text-gray-500 mt-1">Income vs Expenses — last 6 months</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Income
            </span>
            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <span className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" /> Expense
            </span>
          </div>
        </div>
        <div className="bg-transparent rounded-xl">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyData} barCategoryGap="25%" barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#6b7280', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                width={40}
                dx={-10}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)', radius: 6 }} />
              <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} name="Income" />
              <Bar dataKey="Expense" fill="#f97316" radius={[6, 6, 0, 0]} name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie chart - Clean Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900">Spending by Category</h3>
          <p className="text-sm font-medium text-gray-500 mt-1">Breakdown of all your expenses</p>
        </div>
        {hasCategoryData ? (
          <div className="bg-transparent rounded-xl">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map((_, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      stroke="none"
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={10}
                  wrapperStyle={{ paddingTop: '20px' }}
                  formatter={(value) => (
                    <span style={{ fontSize: 13, color: '#4b5563', fontWeight: 600 }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center bg-gray-50 rounded-xl border border-gray-100">
            <span className="text-4xl mb-3">📊</span>
            <p className="text-sm font-bold text-gray-500">No expense data yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
