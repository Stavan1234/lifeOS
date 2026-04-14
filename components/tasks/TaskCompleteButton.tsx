// components/tasks/TaskCompleteButton.tsx
'use client';
import confetti from 'canvas-confetti';

export function TaskCompleteButton() {
  const handleComplete = () => {
    confetti({ particleCount: 80, spread: 55, origin: { y: 0.6 }, colors: ['#84D2C5', '#FFB5A7', '#FFD166'], startVelocity: 15, gravity: 0.8 });
    // Add completion logic here
  };
  return <button onClick={handleComplete} className="bg-primary text-white rounded-full px-4 py-2 btn-squeeze">Complete Task</button>;
}