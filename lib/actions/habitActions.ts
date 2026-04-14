'use server';

import { revalidatePath } from 'next/cache';
import { connectToDatabase } from '../db/mongodb';
import Habit from '../db/models/Habit';
import HabitLog from '../db/models/HabitLog';
import User from '../db/models/User';

const getUTCDateKey = (date: Date | string | number) => {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
};

export async function createHabit(data: any) {
  try {
    await connectToDatabase();
    
    const newHabit = new Habit(data);
    await newHabit.save();
    
    revalidatePath('/'); // generic revalidation
    return { success: true, habit: JSON.parse(JSON.stringify(newHabit)) };
  } catch (error: any) {
    console.error('Error creating habit:', error);
    return { success: false, error: error.message };
  }
}

export async function logHabitCompletion(userId: string, habitId: string, wasTinyVersion: boolean = false) {
  try {
    await connectToDatabase();

    const today = new Date();

    const log = new HabitLog({
      userId,
      habitId,
      date: today,
      wasTinyVersion,
    });
    
    await log.save();

    const streakRes = await updateStreakAndBadges(userId);
    const statsRes = await getHabitStats(userId);
    
    revalidatePath('/');
    return { 
      success: true, 
      log: JSON.parse(JSON.stringify(log)),
      newBadges: streakRes?.newBadges || [],
      isStreakMilestone: streakRes?.isStreakMilestone || false,
      stats: statsRes.success ? statsRes.stats : null
    };
  } catch (error: any) {
    console.error('Error logging habit:', error);
    return { success: false, error: error.message };
  }
}

async function updateStreakAndBadges(userId: string) {
  try {
    const user = await User.findById(userId);
    if (!user) return { success: false };

    // 1. Fetch all HabitLogs for the user
    const allLogs = await HabitLog.find({ userId }).sort({ date: -1 }).lean();
    
    // Group logs by exact date to analyze streaks
    const logDatesSet = new Set<string>();
    allLogs.forEach((log: any) => {
      logDatesSet.add(getUTCDateKey(log.date));
    });

    const sortedDates = Array.from(logDatesSet).sort();

    let currentStreak = 0;
    let longestStreak = user.streakData?.longestStreak || 0;

    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);
    const todayKey = todayUTC.toISOString().split('T')[0];

    const yesterdayUTC = new Date(todayUTC);
    yesterdayUTC.setUTCDate(yesterdayUTC.getUTCDate() - 1);
    const yesterdayKey = yesterdayUTC.toISOString().split('T')[0];

    // Current Streak logic: consecutive days ending yesterday or today
    let checkDateUTC = new Date(todayUTC);
    if (!logDatesSet.has(todayKey) && logDatesSet.has(yesterdayKey)) {
      checkDateUTC = new Date(yesterdayUTC);
    }
    
    while (logDatesSet.has(checkDateUTC.toISOString().split('T')[0])) {
      currentStreak++;
      checkDateUTC.setUTCDate(checkDateUTC.getUTCDate() - 1);
    }

    // Longest Streak logic: calculate maximum consecutive segment over all time
    let maxStreak = 0;
    let currentCalcStreak = 0;
    let prevDateStr: string | null = null;
    
    for (let i = 0; i < sortedDates.length; i++) {
      if (prevDateStr === null) {
        currentCalcStreak = 1;
      } else {
        const d1 = new Date(prevDateStr + 'T00:00:00Z');
        const d2 = new Date(sortedDates[i] + 'T00:00:00Z');
        const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 3600 * 24));
        if (diff === 1) {
          currentCalcStreak++;
        } else {
          currentCalcStreak = 1; // reset streak if gap > 1 day
        }
      }
      if (currentCalcStreak > maxStreak) maxStreak = currentCalcStreak;
      prevDateStr = sortedDates[i];
    }
    longestStreak = Math.max(longestStreak, maxStreak);

    // Save streakData to User
    if (!user.streakData) user.streakData = { currentStreak: 0, longestStreak: 0 };
    user.streakData.currentStreak = currentStreak;
    user.streakData.longestStreak = longestStreak;
    user.streakData.lastLogDate = new Date();

    // 2. Badges Evaluation
    const existingBadges = user.badges?.map((b: any) => typeof b === 'string' ? b : b.name) || [];
    const newBadges: { name: string, icon: string, earnedAt: Date }[] = [];

    const awardBadge = (name: string, icon: string) => {
      if (!existingBadges.includes(name)) {
        const badgeObj = { name, icon, earnedAt: new Date() };
        newBadges.push(badgeObj);
        if (!user.badges) user.badges = [];
        user.badges.push(badgeObj as any);
        existingBadges.push(name);
      }
    };

    const totalCompletions = allLogs.length;

    // Check for Q2 Habits
    const habits = await Habit.find({ userId }).lean();
    const q2HabitIds = habits
        .filter((h: any) => h.importance >= 4 && h.urgency <= 3)
        .map((h: any) => h._id.toString());
    
    const q2LogCount = allLogs.filter((log: any) => q2HabitIds.includes(log.habitId.toString())).length;
    const tinyLogCount = allLogs.filter((log: any) => log.wasTinyVersion).length;

    if (currentStreak >= 3) awardBadge("Rising Star", "Sparkles");
    if (currentStreak >= 7) awardBadge("Consistent", "Repeat");
    if (currentStreak >= 30) awardBadge("Unstoppable", "Crown");
    if (totalCompletions >= 50) awardBadge("Tiny Habit Champion", "Award");
    if (q2LogCount >= 10) awardBadge("Q2 Master", "Target");
    if (tinyLogCount >= 5) awardBadge("Tiny Habit Pro", "Ruler");

    const isStreakMilestone = [7, 30, 100].includes(currentStreak);

    await user.save();
    return { success: true, newBadges: JSON.parse(JSON.stringify(newBadges)), isStreakMilestone };

  } catch (error) {
    console.error("Error updating streak and badges:", error);
    return { success: false, error };
  }
}

export async function getUserHabits(userId: string) {
  try {
    await connectToDatabase();
    const habits = await Habit.find({ userId, isActive: true }).lean();
    return { success: true, habits: JSON.parse(JSON.stringify(habits)) };
  } catch (error: any) {
    console.error('Error getting user habits:', error);
    return { success: false, error: error.message };
  }
}

export async function getHabitStats(userId: string) {
  try {
    await connectToDatabase();
    
    const user = await User.findById(userId).lean();
    const allLogs = await HabitLog.find({ userId }).lean();
    
    const totalCompletions = allLogs.length;

    const weeklyBreakdown = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);
    const todayKey = todayUTC.toISOString().split('T')[0];
    
    const sevenDaysAgoUTC = new Date(todayUTC);
    sevenDaysAgoUTC.setUTCDate(sevenDaysAgoUTC.getUTCDate() - 6);

    const todayLogs: any[] = [];
    const weeklyLogs: any[] = [];

    allLogs.forEach((log: any) => {
      const d = new Date(log.date);
      if (d >= sevenDaysAgoUTC) {
        const dayStr = dayNames[d.getDay()] as keyof typeof weeklyBreakdown;
        if(dayStr in weeklyBreakdown) weeklyBreakdown[dayStr]++;
        weeklyLogs.push({ habitId: log.habitId.toString(), date: log.date });
      }
      
      const logKey = getUTCDateKey(log.date);
      if (logKey === todayKey) {
        todayLogs.push({ habitId: log.habitId.toString(), date: log.date });
      }
    });

    return { 
      success: true, 
      stats: {
        currentStreak: user?.streakData?.currentStreak || 0,
        longestStreak: user?.streakData?.longestStreak || 0,
        totalCompletions,
        weeklyBreakdown,
        todayLogs,
        weeklyLogs
      }
    };
  } catch (error: any) {
    console.error('Error getting habit stats:', error);
    return { success: false, error: error.message };
  }
}

export async function getBadges(userId: string) {
  try {
    await connectToDatabase();
    const user = await User.findById(userId).lean();
    
    const badges = (user?.badges || []).map((b: any) => {
      if (typeof b === 'string') return { name: b, icon: 'Award', earnedAt: new Date() };
      return b;
    });

    return { success: true, badges: JSON.parse(JSON.stringify(badges)) };
  } catch (error: any) {
    console.error('Error getting badges:', error);
    return { success: false, error: error.message };
  }
}

export async function updateHabit(habitId: string, data: any) {
  try {
    await connectToDatabase();
    const habit = await Habit.findByIdAndUpdate(habitId, data, { new: true });
    revalidatePath('/');
    return { success: true, habit: JSON.parse(JSON.stringify(habit)) };
  } catch (error: any) {
    console.error('Error updating habit:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteHabit(habitId: string) {
  try {
    await connectToDatabase();
    await Habit.findByIdAndUpdate(habitId, { isActive: false });
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting habit:', error);
    return { success: false, error: error.message };
  }
}
