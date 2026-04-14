// app/dashboard/tasks/page.tsx
'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckCircle2, Clock, AlertCircle, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskCard, type Task } from '@/components/tasks/TaskCard';
import { AddTaskModal } from '@/components/tasks/AddTaskModal';

type Filter = 'all' | 'high' | 'medium' | 'low';

const filterLabels: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: '🔴 High' },
  { value: 'medium', label: '🟡 Medium' },
  { value: 'low', label: '🟢 Low' },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [showDone, setShowDone] = useState(false);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      if (Array.isArray(data)) setTasks(data);
    } catch (e) {
      console.error('Failed to fetch tasks', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Add task
  const handleAdd = async (taskData: {
    title: string;
    description: string;
    priority: string;
    deadline: string;
    isRecurring: boolean;
    recurrenceRule: string;
    tags: string[];
  }) => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData),
    });
    const newTask = await res.json();
    setTasks((prev) => [newTask, ...prev]);
  };

  // Complete / uncomplete task
  const handleComplete = async (id: string, status: 'pending' | 'completed') => {
    // Optimistic update
    setTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, status } : t))
    );
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
  };

  // Delete task
  const handleDelete = async (id: string) => {
    // Optimistic update
    setTasks((prev) => prev.filter((t) => t._id !== id));
    await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
  };

  // Derived state
  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const overdueTasks = pendingTasks.filter(
    (t) => new Date(t.deadline) < new Date(new Date().setHours(0, 0, 0, 0))
  );

  const filteredPending =
    filter === 'all' ? pendingTasks : pendingTasks.filter((t) => t.priority === filter);

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-sm text-muted mt-0.5">
            {pendingTasks.length === 0
              ? 'All caught up! 🎉'
              : `${pendingTasks.length} task${pendingTasks.length !== 1 ? 's' : ''} remaining`}
          </p>
        </div>
        <Button
          onClick={() => setModalOpen(true)}
          className="rounded-full gap-2 bg-primary hover:bg-primary-dark text-white active:scale-95 transition-transform shadow-sm"
        >
          <Plus className="h-4 w-4" /> Add Task
        </Button>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3"
      >
        <StatCard
          icon={<ListTodo className="w-4 h-4" />}
          label="Pending"
          value={pendingTasks.length}
          color="text-primary"
          bg="bg-primary-light"
        />
        <StatCard
          icon={<CheckCircle2 className="w-4 h-4" />}
          label="Done today"
          value={completedTasks.filter(
            (t) => t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString()
          ).length}
          color="text-emerald-600"
          bg="bg-emerald-50"
        />
        <StatCard
          icon={<AlertCircle className="w-4 h-4" />}
          label="Overdue"
          value={overdueTasks.length}
          color={overdueTasks.length > 0 ? 'text-red-500' : 'text-muted'}
          bg={overdueTasks.length > 0 ? 'bg-red-50' : 'bg-muted/10'}
        />
      </motion.div>

      {/* Overdue alert */}
      <AnimatePresence>
        {overdueTasks.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 flex items-center gap-3"
          >
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600">
              You have <strong>{overdueTasks.length}</strong> overdue task{overdueTasks.length !== 1 ? 's' : ''}. Time to tackle them!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Priority filter pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex gap-2 flex-wrap"
      >
        {filterLabels.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all active:scale-95
              ${filter === f.value
                ? 'bg-foreground text-background border-foreground'
                : 'bg-card text-muted border-border hover:border-foreground/30'
              }`}
          >
            {f.label}
          </button>
        ))}
      </motion.div>

      {/* Pending tasks */}
      <div className="space-y-2">
        {loading ? (
          // Skeleton loader
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-card rounded-2xl border border-border animate-pulse" />
            ))}
          </div>
        ) : filteredPending.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="text-4xl mb-3">
              {filter !== 'all' ? '🔍' : '✅'}
            </div>
            <p className="text-sm text-muted">
              {filter !== 'all'
                ? `No ${filter} priority tasks`
                : 'No pending tasks — you\'re crushing it!'}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => setModalOpen(true)}
                className="mt-3 text-sm text-primary hover:underline"
              >
                Add your first task
              </button>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredPending.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={handleComplete}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Completed section */}
      {completedTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <button
            onClick={() => setShowDone(!showDone)}
            className="flex items-center gap-2 text-sm text-muted hover:text-foreground transition-colors mb-3"
          >
            <CheckCircle2 className="w-4 h-4 text-primary" />
            <span>Completed ({completedTasks.length})</span>
            <Clock className="w-3.5 h-3.5 ml-auto" />
            <span className="text-xs">{showDone ? 'Hide' : 'Show'}</span>
          </button>

          <AnimatePresence>
            {showDone && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2 overflow-hidden"
              >
                {completedTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onComplete={handleComplete}
                    onDelete={handleDelete}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Add Task Modal */}
      <AddTaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAdd}
      />
    </div>
  );
}

// Stat card sub-component
function StatCard({
  icon, label, value, color, bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-card rounded-2xl border border-border p-3 card-hover">
      <div className={`w-7 h-7 rounded-full ${bg} ${color} flex items-center justify-center mb-2`}>
        {icon}
      </div>
      <p className="text-xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}