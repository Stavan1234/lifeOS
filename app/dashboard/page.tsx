'use client';

export default function DashboardPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Tasks</h2>
          <p className="text-2xl font-bold">0</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Expenses</h2>
          <p className="text-2xl font-bold">$0</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Habits</h2>
          <p className="text-2xl font-bold">0</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Reminders</h2>
          <p className="text-2xl font-bold">0</p>
        </div>
      </div>
    </div>
  );
}