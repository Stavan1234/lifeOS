This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## 💸 Expenses Module

### Features

| Feature | Details |
|---|---|
| Add Transaction | Income or expense with label, amount, category, date, and payment method |
| Summary Cards | Net balance (dynamic green/red), total income, total expenses |
| Charts | Monthly income vs expense bar chart · Category spending donut chart |
| Filters | Filter transactions by All / Income / Expense with live counts |
| Empty State | Friendly prompt when no transactions exist |
| Validation | Client-side form validation with inline error messages |
| Date Picker | Select any past date; defaults to today |

### Folder Structure

```
app/
  api/
    expenses/
      route.ts          ← GET + POST API route (auth-protected)
  dashboard/
    expenses/
      page.tsx          ← Main expenses page (data fetching, state, layout)

components/
  expenses/
    ExpenseForm.tsx     ← Add-transaction form
    ExpenseList.tsx     ← Transaction cards list + empty state
    ExpenseCharts.tsx   ← Recharts bar + pie charts
    ExpenseFilters.tsx  ← All / Income / Expense filter tabs
    SummaryCards.tsx    ← Balance, income, expense stat cards

lib/
  db/
    models/
      Expense.ts        ← Mongoose schema
```

### Data Flow

```
User fills ExpenseForm
  → POST /api/expenses  (fetch)
    → auth() checks session
      → Expense.create() saves to MongoDB
        → fetchExpenses() re-fetches GET /api/expenses
          → setExpenses() updates React state
            → SummaryCards / ExpenseCharts / ExpenseList re-render
```

### Tech Used

- **Next.js 16** App Router — page and API route handlers
- **TypeScript** — full type safety across all components
- **Tailwind CSS** — utility-first styling with CSS custom properties
- **MongoDB + Mongoose** — `Expense` model with userId, label, amount, type, category, paymentMethod, timestamp
- **NextAuth v5** — session-based auth via `auth()` in API routes
- **Recharts** — `BarChart` (monthly) + `PieChart` (category breakdown)
- **React `useMemo`** — memoised aggregation (totals, filtered list, chart data)
- **`next/dynamic`** — SSR-safe lazy load for Recharts components
