// components/tasks/TaskCompleteButton.tsx
// NOTE: This component is kept for backwards compatibility.
// The primary task completion logic now lives inside TaskCard.tsx
// which handles optimistic UI + confetti directly.
'use client';
import confetti from 'canvas-confetti';

interface TaskCompleteButtonProps {
  taskId: string;
  onComplete?: () => void;
}

export function TaskCompleteButton({ taskId, onComplete }: TaskCompleteButtonProps) {
  const handleComplete = async () => {
    confetti({
      particleCount: 80,
      spread: 55,
      origin: { y: 0.6 },
      colors: ['#84D2C5', '#FFB5A7', '#FFD166'],
      startVelocity: 15,
      gravity: 0.8,
      ticks: 200,
    });

    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: taskId, status: 'completed' }),
    });

    onComplete?.();
  };

  return (
    <button
      onClick={handleComplete}
      className="bg-primary text-white rounded-full px-4 py-2 active:scale-95 transition-transform hover:bg-primary-dark"
    >
      Complete Task
    </button>
  );
}