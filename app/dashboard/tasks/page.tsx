'use client';

export default function TasksPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Tasks</h1>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Sample Task</h2>
          <p className="text-gray-600">This is a placeholder task item</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border">
          <h2 className="font-semibold mb-2">Another Task</h2>
          <p className="text-gray-600">This is another placeholder task</p>
        </div>
      </div>
    </div>
  );
}
