"use client";

import { useState, useOptimistic } from "react";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { Flame, Trophy, Check, Zap, Target, BookOpen, UserCircle } from "lucide-react";
import { logHabitCompletion } from "@/lib/actions/habitActions";
import { useRouter } from "next/navigation";
import { useConfettiOnBadge } from "../hooks/useConfettiOnBadge";
import { BadgeUnlockModal } from "./BadgeUnlockModal";
import HabitCardMenu from "./HabitCardMenu";
import { IdentityPreview } from "@/components/shared/IdentityPreview";
import { toast } from "sonner";

export default function HabitsClient({ habits, primaryHabit, stats, badges, activeHabitsCount, tip, userId }: any) {
  const router = useRouter();
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const [justLoggedId, setJustLoggedId] = useState<string | null>(null);
  const [newBadges, setNewBadges] = useState<{name: string, icon: string}[]>([]);
  const [tinyToggled, setTinyToggled] = useState<Record<string, boolean>>({});

  useConfettiOnBadge(newBadges);

  const [optimisticStats, addOptimisticLog] = useOptimistic(
    stats,
    (state: any, newLog: any) => ({
      ...state,
      todayLogs: [...(state.todayLogs || []), newLog],
      totalCompletions: (state.totalCompletions || 0) + 1,
    })
  );

  const todayLogs = optimisticStats.todayLogs || [];

  const completedTodayCount = todayLogs.length;
  // Make sure we never divide by zero
  const progressPercent = activeHabitsCount > 0 
    ? Math.min(100, Math.round((completedTodayCount / activeHabitsCount) * 100)) 
    : 0;

  const handleLog = async (habitId: string) => {
    if (loggingId) return;
    
    setLoggingId(habitId);
    setJustLoggedId(habitId);
    
    const isTiny = !!tinyToggled[habitId];

    // Fire optimistic UI update instantly
    addOptimisticLog({ habitId, date: new Date(), wasTinyVersion: isTiny });

    try {
      const res = await logHabitCompletion(userId, habitId, isTiny);
      if (res.success) {
        if (res.newBadges && res.newBadges.length > 0) {
          setNewBadges(res.newBadges);
          toast.success(`You unlocked ${res.newBadges.length} new badge${res.newBadges.length > 1 ? 's' : ''}!`);
        } else if (res.isStreakMilestone) {
          confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#f97316', '#fbbf24', '#ef4444', '#10b981']
          });
          toast.success(`🔥 Huge Milestone Reached! Keep the streak alive!`);
        } else {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['var(--color-primary)', 'var(--color-secondary)', '#fbbf24']
          });
          toast.success("Habit logged successfully!");
        }
        
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoggingId(null);
      setTimeout(() => setJustLoggedId(null), 1200);
    }
  };

  const cardBaseClass = "bg-white/80 dark:bg-black/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-sm transition-all hover:shadow-sm";

  const renderBadgeIcon = (badgeName: string) => {
    if (badgeName.includes('Streak')) return <Flame className="w-6 h-6 text-orange-500" />;
    return <Trophy className="w-6 h-6 text-yellow-500" />;
  };

  return (
    <motion.div 
      className="flex flex-col gap-6 pb-12 relative"
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 17, bounce: 0.5 }}
    >
      <BadgeUnlockModal badges={newBadges} onClose={() => setNewBadges([])} />
      
      {/* Top Section: 2fr / 1fr Bento Grid on desktop, 1 col on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2fr): Habit List */}
        <div className={`lg:col-span-2 flex flex-col min-h-[400px] max-h-[600px] relative overflow-hidden ${cardBaseClass} p-0 sm:p-0`}>
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="p-6 border-b border-border/50 sticky top-0 bg-white/50 dark:bg-black/50 backdrop-blur-md z-10 flex items-center gap-3">
            <div className="bg-primary/20 p-3 rounded-xl border border-primary/20">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Daily Habits</h2>
              <p className="text-sm font-medium text-foreground/60">Check them off to build your identity.</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 custom-scrollbar">
            {habits && habits.length > 0 ? (
              habits.map((habit: any) => {
                const isLoggedToday = todayLogs.some((l: any) => l.habitId === habit._id);
                const isCurrentlyLogging = loggingId === habit._id;
                const isJustLogged = justLoggedId === habit._id;

                return (
                  <motion.div 
                    key={habit._id} 
                    whileHover={{ scale: isLoggedToday ? 1 : 1.01, y: isLoggedToday ? 0 : -2 }}
                    whileTap={{ scale: isLoggedToday ? 1 : 0.98 }}
                    animate={isJustLogged ? { 
                      scale: [1, 1.05, 1],
                      backgroundColor: ['var(--color-card)', 'rgba(34, 197, 94, 0.2)', 'var(--color-card)'],
                      boxShadow: ['none', '0 0 20px rgba(34, 197, 94, 0.4)', 'none']
                    } : {}}
                    transition={{ type: "spring", stiffness: 400, damping: 17, bounce: 0.5 }}
                    className={`group relative p-4 rounded-2xl border transition-all glass-panel ${
                      isLoggedToday 
                        ? 'bg-secondary/10 border-secondary/30 opacity-70' 
                        : 'bg-background/40 border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="absolute top-4 right-4 sm:top-5 sm:right-[150px] z-10 hidden sm:block opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
                      <HabitCardMenu habit={habit} userId={userId} />
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex-1 pr-6">
                        <div className="flex items-center justify-between sm:block">
                          <h3 className={`text-xl font-bold mb-1 ${isLoggedToday ? 'text-foreground/70 line-through' : 'text-foreground'}`}>
                            {habit.name}
                          </h3>
                          <div className="sm:hidden -mt-2 -mr-2">
                            <HabitCardMenu habit={habit} userId={userId} />
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 text-sm mt-2">
                          {habit.cue && (
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary font-semibold rounded-lg">
                              <Target className="w-4 h-4" /> {habit.cue}
                            </span>
                          )}
                          {habit.timeOfDay && (
                            <span className="flex items-center gap-1.5 px-3 py-1 bg-secondary/20 text-foreground/80 font-semibold rounded-lg">
                              ⏰ {habit.timeOfDay}
                            </span>
                          )}
                        </div>
                        
                        {habit.tinyVersion && !isLoggedToday && (
                          <div className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                            <p className="text-sm italic text-foreground/60 border-l-2 border-primary/40 pl-3">
                              Tiny version: {habit.tinyVersion}
                            </p>
                            <label className="flex items-center w-fit gap-2 cursor-pointer text-xs font-semibold text-foreground/80 bg-secondary/10 px-2.5 py-1.5 rounded-md border border-secondary/20 hover:bg-secondary/20 transition-colors ml-3 sm:ml-0">
                              <input 
                                type="checkbox" 
                                className="w-3.5 h-3.5 accent-primary cursor-pointer"
                                checked={!!tinyToggled[habit._id]}
                                onChange={(e) => setTinyToggled(prev => ({ ...prev, [habit._id]: e.target.checked }))}
                              />
                              Did this instead
                            </label>
                          </div>
                        )}
                      </div>

                      <motion.button
                        whileHover={{ scale: isLoggedToday ? 1 : 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 500, damping: 15 }}
                        onClick={() => handleLog(habit._id)}
                        disabled={isCurrentlyLogging || isLoggedToday}
                        className={`shrink-0 w-full sm:w-auto px-6 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                          isLoggedToday 
                            ? 'bg-secondary text-secondary-foreground border border-secondary shadow-inner cursor-default' 
                            : 'bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-primary/50'
                        }`}
                      >
                        {isLoggedToday ? (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.6 }}>
                            <Check className="w-6 h-6" />
                          </motion.div>
                        ) : (
                          <>
                            {isCurrentlyLogging || isJustLogged ? (
                               <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : <Check className="w-6 h-6" />}
                            I did it!
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-70 mt-12">
                <div className="bg-secondary/40 p-6 rounded-full mb-4 inline-block">
                  <BookOpen className="w-10 h-10 text-foreground/50" />
                </div>
                <p className="text-lg font-medium">No active habits found.<br/>Click 'New Habit' to build your system!</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1fr): Stats Stack */}
        <div className="flex flex-col gap-6 lg:col-span-1">
          
          {/* Streak Card */}
          <div className={`${cardBaseClass} bg-gradient-to-br from-white/90 to-orange-50/50 dark:from-black/90 dark:to-orange-950/20 border-orange-500/20 relative`}>
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Flame className="w-32 h-32 text-orange-500" />
            </div>
            <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-widest mb-5">Streak</h3>
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-4">
                <div className="bg-orange-500/20 p-4 rounded-full border border-orange-500/30">
                  <Flame className="w-8 h-8 text-orange-500 drop-shadow-md" />
                </div>
                <div>
                  <p className="text-4xl font-black text-foreground">{optimisticStats.currentStreak}</p>
                  <p className="text-xs text-foreground/60 font-medium mt-1">Current Days</p>
                </div>
              </div>
              <div className="text-center pr-2">
                <p className="text-2xl font-bold text-foreground/80">{optimisticStats.longestStreak}</p>
                <p className="text-xs text-foreground/50 font-medium">Best</p>
              </div>
            </div>
          </div>

          {/* Progress Ring */}
          <div className={`${cardBaseClass} flex flex-col items-center justify-center py-8 relative`}>
            <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-widest absolute top-6 left-6">Today's Progress</h3>
            <div className="w-32 h-32 mt-6 relative">
              <CircularProgressbar 
                value={progressPercent} 
                text={`${progressPercent}%`}
                strokeWidth={10}
                styles={buildStyles({
                  textSize: '24px',
                  pathColor: `var(--color-primary, #10b981)`,
                  textColor: 'var(--color-foreground, #111827)',
                  trailColor: 'var(--color-secondary, #e5e7eb)',
                  pathTransitionDuration: 0.5,
                })}
              />
            </div>
            <p className="text-sm text-foreground/70 mt-6 font-medium">
              {completedTodayCount} of {activeHabitsCount} habits completed
            </p>
          </div>

          {/* Badge Wall */}
          <div className={`${cardBaseClass} flex flex-col flex-1`}>
            <h3 className="text-xs font-bold text-foreground/50 uppercase tracking-widest mb-4">Badge Wall</h3>
            {badges?.length > 0 ? (
              <div className="flex flex-row gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
                {badges.map((badge: any, i: number) => {
                  const badgeName = typeof badge === 'string' ? badge : badge.name;
                  return (
                   <div key={i} className="flex-shrink-0 flex flex-col items-center justify-center min-w-[70px] w-[70px] h-[80px] p-2 bg-secondary/30 rounded-xl border border-secondary/50 snap-center transition-transform hover:scale-105">
                     <div className="bg-background/80 rounded-full p-2 shadow-sm mb-2 transform scale-90">
                       {renderBadgeIcon(badgeName)}
                     </div>
                     <span className="text-[10px] font-semibold text-center leading-tight truncate w-full px-1">{badgeName}</span>
                   </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-center text-sm text-foreground/50 bg-secondary/30 rounded-xl border border-secondary/50 p-4">
                Complete habits<br/>to earn badges!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: 1fr / 1fr Bento Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
        
        {/* Identity Preview Card */}
        <div className={`${cardBaseClass} flex items-center justify-center`}>
           <IdentityPreview 
             totalCompletions={optimisticStats.totalCompletions || 0}
             identityStatement={primaryHabit?.identityAnchor || "the architect of my future"}
           />
        </div>

        {/* Atomic Tip Card */}
        <div className={`${cardBaseClass} bg-gradient-to-r from-primary/10 via-secondary/20 to-primary/5 border-primary/20 flex flex-col justify-center`}>
          <div className="flex items-start gap-5">
            <div className="bg-primary/20 p-4 rounded-full shrink-0 border border-primary/20 shadow-sm">
               <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <div className="py-2">
              <h3 className="text-xs font-bold text-primary mb-3 uppercase tracking-widest">Atomic Tip</h3>
              <p className="text-xl font-medium text-foreground/90 italic tracking-wide leading-relaxed">"{tip}"</p>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
