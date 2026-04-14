'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, CheckSquare, Clock, Zap, Coffee, BatteryLow, PlusCircle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from "lucide-react";

type Reminder = {
  _id: string;
  title?: string;
  moduleType: 'task' | 'habit' | 'expense';
  moduleId: string;
  scheduledFor: string;
  status: 'active' | 'completed' | 'cancelled';
  repeatCount: number;
  vibeSnapshot: 'beast' | 'chill' | 'low';
};

export default function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  // New Reminder Form State
  const [newTitle, setNewTitle] = useState('My Awesome Task');
  const [type, setType] = useState<'task' | 'habit' | 'expense'>('task');
  const [vibe, setVibe] = useState<'beast' | 'chill' | 'low'>('beast');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [timeStr, setTimeStr] = useState('12:00');

  useEffect(() => {
    fetchReminders();
  }, []);

  const fetchReminders = async () => {
    try {
      const res = await fetch('/api/reminders');
      if (res.ok) {
        const data = await res.json();
        setReminders(data.reminders || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const createReminder = async () => {
    if (!date) return alert('Please set a schedule date');
    
    // Combine Date + Time string
    const [hours, minutes] = timeStr.split(':').map(Number);
    const finalDate = new Date(date);
    finalDate.setHours(hours, minutes, 0, 0);

    try {
      const randomObjectId = '507f1f77bcf86cd799439011'; 

      const res = await fetch('/api/reminders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          moduleType: type,
          moduleId: randomObjectId,
          scheduledFor: finalDate.toISOString(),
          vibeSnapshot: vibe,
        }),
      });

      if (res.ok) {
        fetchReminders();
        setOpen(false);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const markComplete = async (id: string) => {
    try {
      await fetch(`/api/reminders/${id}/complete`, {
        method: 'PATCH',
      });
      fetchReminders();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="p-6 text-xl">Loading your Vibes...</div>;

  const activeReminders = reminders.filter(r => r.status === 'active');
  const completedReminders = reminders.filter(r => r.status === 'completed');

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            <Zap className="h-8 w-8 text-indigo-500" />
            Reminder Engine
          </h1>
          <p className="text-slate-500 mt-2 text-lg">Adaptive nudges for your workflow.</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-lg rounded-full px-6 py-6 transition transform hover:-translate-y-1">
              <PlusCircle className="mr-2 h-5 w-5" />
              New Reminder
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl overflow-visible">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Schedule a Push</DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Task Title</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="What do you need to do?"
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Type</label>
                <div className="flex gap-2">
                  {['task', 'habit', 'expense'].map((t) => (
                    <Button key={t} variant={type === t ? 'default' : 'outline'} onClick={() => setType(t as any)} className="capitalize flex-1">
                      {t}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Vibe Snapshot</label>
                <div className="grid grid-cols-3 gap-2">
                  <VibeButton selected={vibe === 'beast'} onClick={() => setVibe('beast')} icon={<Zap size={16}/>} label="Beast" />
                  <VibeButton selected={vibe === 'chill'} onClick={() => setVibe('chill')} icon={<Coffee size={16}/>} label="Chill" />
                  <VibeButton selected={vibe === 'low'} onClick={() => setVibe('low')} icon={<BatteryLow size={16}/>} label="Low" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Scheduled For</label>
                
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!date && "text-muted-foreground"}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={(newDate) => {
                         if (!newDate) return;
                         setDate(newDate);
                      }}
                      initialFocus
                    />
                    <div className="p-3 border-t bg-slate-50 flex items-center gap-2">
                       <input 
                         type="time" 
                         value={timeStr}
                         onChange={e => setTimeStr(e.target.value)}
                         className="flex-1 px-2 py-1 text-sm border rounded-md"
                       />
                       <PopoverTrigger asChild>
                         <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700">SET</Button>
                       </PopoverTrigger>
                    </div>
                  </PopoverContent>
                </Popover>

                <div className="flex gap-2 mt-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 text-xs" 
                    onClick={() => {
                      const d = new Date(); d.setHours(d.getHours() + 1);
                      setDate(d);
                      setTimeStr(format(d, 'HH:mm'));
                    }}
                  >+1 Hour</Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1 text-xs" 
                    onClick={() => {
                      const d = new Date(); d.setDate(d.getDate() + 1);
                      setDate(d);
                      setTimeStr(format(d, 'HH:mm'));
                    }}
                  >Tomorrow</Button>
                </div>
              </div>
            </div>
            <Button onClick={createReminder} className="w-full h-12 text-lg font-bold bg-indigo-600 hover:bg-indigo-700">Set Reminder</Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-indigo-900 border-b pb-2">
            <Bell className="h-5 w-5 text-indigo-500" /> Active
            <span className="bg-indigo-100 text-indigo-700 text-sm px-2 py-1 rounded-full">{activeReminders.length}</span>
          </h2>
          <div className="space-y-4">
            {activeReminders.map((r, i) => (
              <ReminderCard key={r._id} reminder={r} onComplete={() => markComplete(r._id)} index={i} />
            ))}
            {activeReminders.length === 0 && (
              <div className="text-center p-12 bg-white rounded-3xl border border-dashed border-slate-300">
                <Clock className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                <p className="text-slate-500 font-medium">You are all caught up!</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 text-emerald-900 border-b pb-2">
            <CheckSquare className="h-5 w-5 text-emerald-500" /> Completed
          </h2>
          <div className="space-y-4 opacity-75">
            {completedReminders.map((r, i) => (
              <ReminderCard key={r._id} reminder={r} isComplete index={i} />
            ))}
            {completedReminders.length === 0 && (
              <div className="text-center p-12 text-slate-400 font-medium">No completed reminders yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function VibeButton({ selected, onClick, icon, label }: any) {
  return (
    <div 
      onClick={onClick}
      className={`cursor-pointer flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${selected ? 'border-2 border-indigo-500 bg-indigo-50 text-indigo-700 shadow-md transform scale-105' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'}`}
    >
      <div className="mb-1">{icon}</div>
      <span className="text-xs font-bold uppercase">{label}</span>
      </div>
  );
}

function ReminderCard({ reminder, onComplete, isComplete, index }: any) {
  const getVibeColors = (vibe: string) => {
    if(isComplete) return 'border-emerald-200 bg-emerald-50';
    switch (vibe) {
      case 'beast': return 'border-orange-200 bg-orange-50';
      case 'chill': return 'border-blue-200 bg-blue-50';
      case 'low': return 'border-purple-200 bg-purple-50';
      default: return 'border-slate-200 bg-white';
    }
  };

  const getVibeIcon = (vibe: string) => {
    switch(vibe) {
      case 'beast': return <Zap className="h-5 w-5 text-orange-500" />;
      case 'chill': return <Coffee className="h-5 w-5 text-blue-500" />;
      case 'low': return <BatteryLow className="h-5 w-5 text-purple-500" />;
    }
  }

  return (
    <div 
      className={`relative overflow-hidden group p-6 rounded-3xl border-2 transition-all hover:shadow-xl ${getVibeColors(reminder.vibeSnapshot)}`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex justify-between items-start z-10 relative">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-white shadow-sm flex items-center justify-center border">
            {getVibeIcon(reminder.vibeSnapshot)}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-black tracking-widest uppercase text-slate-500 bg-white px-2 py-1 rounded-full border shadow-sm">
                {reminder.moduleType}
              </span>
              <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                Escalation Level: <span className="bg-white border rounded px-1">{reminder.repeatCount}</span>
              </span>
            </div>
            <h3 className={`text-xl font-bold ${isComplete ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
              {reminder.title || 'Pending User Action'}
            </h3>
            <p className="text-slate-500 text-sm mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Due {new Date(reminder.scheduledFor).toLocaleString()}
            </p>
          </div>
        </div>

        {!isComplete && (
          <Button 
            onClick={onComplete}
            variant="outline" 
            className="rounded-full bg-white hover:bg-emerald-500 hover:text-white border-2 border-emerald-500 text-emerald-600 transition-colors"
          >
            <CheckSquare className="w-4 h-4 mr-2" /> Done
          </Button>
        )}
      </div>
      
      {/* Decorative backdrop */}
      <div className="absolute -right-10 -bottom-10 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-500">
        {getVibeIcon(reminder.vibeSnapshot)}
      </div>
    </div>
  );
}
