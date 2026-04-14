import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getUserHabits, getHabitStats, getBadges } from "@/lib/actions/habitActions";
import HabitsClient from "./components/HabitsClient";
import CreateHabitModal from "./components/CreateHabitModal";
import EisenhowerMatrix from "./components/EisenhowerMatrix";
import { VibeToggle } from "@/components/shared/VibeToggle";
import { ATOMIC_HABITS_TIPS } from "@/lib/constants/tips";
import { Toaster } from "sonner";

export default async function HabitsDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;

  // Fetch data in parallel
  const [habitsRes, statsRes, badgesRes] = await Promise.all([
    getUserHabits(userId),
    getHabitStats(userId),
    getBadges(userId)
  ]);

  const habits = habitsRes.success ? habitsRes.habits : [];
  const stats = statsRes.success 
    ? statsRes.stats 
    : { currentStreak: 0, longestStreak: 0, totalCompletions: 0, weeklySummary: { completedHabits: 0, logs: [] } };
  const badges = badgesRes.success ? badgesRes.badges : [];

  // Pick a random atomic tip on the server to prevent hydration mismatch for random
  const randomTip = ATOMIC_HABITS_TIPS[Math.floor(Math.random() * ATOMIC_HABITS_TIPS.length)];

  // We no longer strictly isolate todayHabit, we pass all habits!
  // But we still pass the first Q2 habit as a highlighted anchor if needed by Identity preview
  const primaryHabit = habits.find((h: any) => h.importance >= 4 && h.urgency <= 3) || habits[0] || null;

  return (
    <div className="flex flex-col gap-8 p-6 lg:p-8 h-full w-full bg-background overflow-y-auto">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mt-2">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Good morning, {session.user.name?.split(' ')[0] || 'Friend'} 
          </h1>
          <p className="text-base text-foreground/60 font-medium">Let's build those systems today.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full border border-primary/20 shadow-sm text-sm font-bold tracking-wide">
            🏆 {badges.length} <span className="hidden sm:inline">Badges</span>
          </div>
          <CreateHabitModal userId={userId} />
          {/* <VibeToggle /> can be placed here if it exists globally, though there is a sidebar usually. But requested here. */}
          <VibeToggle />
        </div>
      </div>

      <HabitsClient 
        habits={habits}
        primaryHabit={primaryHabit}
        stats={stats}
        badges={badges}
        activeHabitsCount={habits.length}
        tip={randomTip}
        userId={userId}
      />

      <EisenhowerMatrix initialHabits={habits} />
      <Toaster position="bottom-center" toastOptions={{ className: 'bg-card text-foreground border-border font-sans rounded-xl' }} />
    </div>
  );
}
