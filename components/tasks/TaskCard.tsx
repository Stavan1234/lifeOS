// components/tasks/TaskCard.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, RepeatIcon, Tag, Calendar } from 'lucide-react';
import confetti from 'canvas-confetti';

export type Task = {
  _id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'completed';
  deadline: string;
  isRecurring: boolean;
  recurrenceRule?: string;
  tags: string[];
  completedAt?: string;
  createdAt: string;
};

const priorityConfig = {
  high: { label: 'High', classes: 'bg-red-100 text-red-600 border-red-200' },
  medium: { label: 'Medium', classes: 'bg-amber-100 text-amber-600 border-amber-200' },
  low: { label: 'Low', classes: 'bg-emerald-100 text-emerald-600 border-emerald-200' },
};

function isOverdue(deadline: string, status: string) {
  if (status === 'completed') return false;
  return new Date(deadline) < new Date(new Date().setHours(0, 0, 0, 0));
}

function formatDeadline(deadline: string) {
  const d = new Date(deadline);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

interface TaskCardProps {
  task: Task;
  onComplete: (id: string, status: 'pending' | 'completed') => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TaskCard({ task, onComplete, onDelete }: TaskCardProps) {
  const [loading, setLoading] = useState(false);
  const overdue = isOverdue(task.deadline, task.status);
  const priority = priorityConfig[task.priority];

  const handleComplete = async () => {
    setLoading(true);
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';

    if (newStatus === 'completed') {
      confetti({
        particleCount: 80,
        spread: 55,
        origin: { y: 0.6 },
        colors: ['#84D2C5', '#FFB5A7', '#FFD166'],
        startVelocity: 15,
        gravity: 0.8,
        ticks: 200,
      });
    }

    await onComplete(task._id, newStatus);
    setLoading(false);
  };

  const handleDelete = async () => {
    await onDelete(task._id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: task.status === 'completed' ? 0.65 : 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`group relative bg-card rounded-2xl border p-4 card-hover transition-all
        ${overdue ? 'border-red-300 bg-red-50/30' : 'border-border'}
        ${task.status === 'completed' ? 'border-border' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        {/* Custom Checkbox */}
        <button
          onClick={handleComplete}
          disabled={loading}
          className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all duration-200 flex items-center justify-center
            ${task.status === 'completed'
              ? 'bg-primary border-primary scale-110'
              : 'border-border hover:border-primary hover:scale-110'
            }`}
        >
          {task.status === 'completed' && (
            <motion.svg
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-2.5 h-2.5 text-white"
              fill="none"
              viewBox="0 0 12 12"
            >
              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className={`font-medium text-sm leading-snug ${task.status === 'completed' ? 'line-through text-muted' : 'text-foreground'}`}>
            {task.title}
          </p>

          {task.description && (
            <p className="text-xs text-muted mt-0.5 line-clamp-1">{task.description}</p>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {/* Priority badge */}
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${priority.classes}`}>
              {priority.label}
            </span>

            {/* Deadline */}
            <span className={`flex items-center gap-1 text-[11px] ${overdue ? 'text-red-500 font-medium' : 'text-muted'}`}>
              <Calendar className="w-3 h-3" />
              {overdue ? `Overdue · ${formatDeadline(task.deadline)}` : formatDeadline(task.deadline)}
            </span>

            {/* Recurring */}
            {task.isRecurring && (
              <span className="flex items-center gap-1 text-[11px] text-primary">
                <RepeatIcon className="w-3 h-3" />
                {task.recurrenceRule || 'Recurring'}
              </span>
            )}

            {/* Tags */}
            {task.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="flex items-center gap-1 text-[11px] bg-primary-light text-primary px-2 py-0.5 rounded-full">
                <Tag className="w-2.5 h-2.5" />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Delete button - visible on hover */}
        <button
          onClick={handleDelete}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-red-50 text-muted hover:text-red-500 flex-shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}