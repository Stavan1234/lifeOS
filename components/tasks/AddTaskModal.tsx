// components/tasks/AddTaskModal.tsx
'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, ChevronDown, ChevronUp, RepeatIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const priorities = [
  { value: 'high', label: '🔴 High' },
  { value: 'medium', label: '🟡 Medium' },
  { value: 'low', label: '🟢 Low' },
];

const recurrenceOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly:mon', label: 'Every Monday' },
  { value: 'weekly:mon,wed,fri', label: 'Mon / Wed / Fri' },
  { value: 'weekly:sat,sun', label: 'Weekends' },
];

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (task: {
    title: string;
    description: string;
    priority: string;
    deadline: string;
    isRecurring: boolean;
    recurrenceRule: string;
    tags: string[];
  }) => Promise<void>;
}

export function AddTaskModal({ open, onClose, onAdd }: AddTaskModalProps) {
  const today = new Date().toISOString().split('T')[0];

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [deadline, setDeadline] = useState(today);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceRule, setRecurrenceRule] = useState('daily');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim()) && tags.length < 5) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onAdd({ title, description, priority, deadline, isRecurring, recurrenceRule, tags });
      // reset
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDeadline(today);
      setIsRecurring(false);
      setRecurrenceRule('daily');
      setTags([]);
      setTagInput('');
      setShowAdvanced(false);
      onClose();
    } catch {
      setError('Failed to add task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && e.target instanceof HTMLInputElement) {
      handleSubmit();
    }
    if (e.key === 'Escape') onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="bg-card rounded-2xl border border-border shadow-xl w-full max-w-md p-6 pointer-events-auto"
              onKeyDown={handleKeyDown}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-foreground">New Task</h2>
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted/30 text-muted transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Title */}
              <div className="space-y-1 mb-4">
                <input
                  autoFocus
                  type="text"
                  placeholder="What needs to be done?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-sm font-medium bg-transparent border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary placeholder:text-muted transition-all"
                />
                {error && <p className="text-xs text-red-500">{error}</p>}
              </div>

              {/* Priority + Deadline row */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-xs text-muted mb-1 block">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full text-sm bg-background border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  >
                    {priorities.map((p) => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted mb-1 block">Deadline</label>
                  <input
                    type="date"
                    value={deadline}
                    min={today}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full text-sm bg-background border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
              </div>

              {/* Advanced toggle */}
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-1.5 text-xs text-muted hover:text-foreground transition-colors mb-2"
              >
                {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showAdvanced ? 'Hide options' : 'More options'}
              </button>

              <AnimatePresence>
                {showAdvanced && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden space-y-3 mb-4"
                  >
                    {/* Description */}
                    <div>
                      <label className="text-xs text-muted mb-1 block">Description</label>
                      <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={2}
                        placeholder="Optional notes..."
                        className="w-full text-sm bg-background border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none transition-all"
                      />
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="text-xs text-muted mb-1 block">Tags <span className="text-muted">(press Enter to add)</span></label>
                      <div className="flex flex-wrap gap-1.5 mb-1.5">
                        {tags.map((tag) => (
                          <span key={tag} className="flex items-center gap-1 text-xs bg-primary-light text-primary px-2 py-0.5 rounded-full">
                            {tag}
                            <button onClick={() => removeTag(tag)} className="hover:text-primary-dark">×</button>
                          </span>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={handleAddTag}
                        placeholder="e.g. work, personal"
                        className="w-full text-sm bg-background border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                      />
                    </div>

                    {/* Recurring */}
                    <div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <div
                          onClick={() => setIsRecurring(!isRecurring)}
                          className={`relative w-9 h-5 rounded-full transition-colors ${isRecurring ? 'bg-primary' : 'bg-border'}`}
                        >
                          <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${isRecurring ? 'translate-x-4' : 'translate-x-0.5'}`} />
                        </div>
                        <span className="text-xs text-foreground flex items-center gap-1">
                          <RepeatIcon className="w-3.5 h-3.5 text-primary" /> Recurring task
                        </span>
                      </label>

                      {isRecurring && (
                        <motion.select
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          value={recurrenceRule}
                          onChange={(e) => setRecurrenceRule(e.target.value)}
                          className="mt-2 w-full text-sm bg-background border border-border rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        >
                          {recurrenceOptions.map((r) => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </motion.select>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  onClick={onClose}
                  variant="ghost"
                  className="flex-1 rounded-full"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-1 rounded-full bg-primary hover:bg-primary-dark text-white gap-2 active:scale-95 transition-transform"
                >
                  <Plus className="w-4 h-4" />
                  {loading ? 'Adding...' : 'Add Task'}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}