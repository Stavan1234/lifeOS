'use client';

export default function RemindersPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Reminders</h1>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Sample Reminder</h2>
          <p className="text-gray-600">This is a placeholder reminder item</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Another Reminder</h2>
          <p className="text-gray-600">This is another placeholder reminder</p>
        </div>
      </div>
    </div>
  );
}
