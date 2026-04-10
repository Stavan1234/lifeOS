'use client';

export default function ExpensesPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Expenses</h1>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Sample Expense</h2>
          <p className="text-gray-600">This is a placeholder expense item</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Another Expense</h2>
          <p className="text-gray-600">This is another placeholder expense</p>
        </div>
      </div>
    </div>
  );
}
