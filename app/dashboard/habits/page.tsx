'use client';

export default function HabitsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Habits</h1>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Sample Habit</h2>
          <p className="text-gray-600">This is a placeholder habit item</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Another Habit</h2>
          <p className="text-gray-600">This is another placeholder habit</p>
        </div>
      </div>
    </div>
  );
}
