"use client";

import React from "react";
import { useHabits } from "@/context/HabitContext";
import { getRecentDates, getDateString, calculateDailyScore, calculateHabitStreaks } from "@/utils/dateUtils";
import { TrendingUp, Zap, AlertTriangle, CheckCircle, BarChart3, Star, Compass } from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export const AnalyticsView: React.FC = () => {
  const { state } = useHabits();
  const activeHabits = state.habits.filter((h) => !h.archived);

  // Computations
  const completionEntries = Object.entries(state.completions);
  const totalDaysLogCount = completionEntries.length;

  // 1. Calculate Individual Habit completion rates
  const habitStats = activeHabits.map((habit) => {
    let completedCount = 0;
    let loggedCount = 0;

    completionEntries.forEach(([_, logs]) => {
      const log = logs[habit.id];
      if (log) {
        loggedCount++;
        if (log.completed) {
          completedCount++;
        }
      }
    });

    const completionRate = loggedCount > 0 ? Math.round((completedCount / loggedCount) * 100) : 0;
    const { currentStreak, longestStreak } = calculateHabitStreaks(state.completions, habit.id, habit.createdAt);

    return {
      id: habit.id,
      name: habit.name,
      category: habit.category,
      color: habit.color,
      icon: habit.icon,
      completionRate,
      longestStreak,
      currentStreak,
      totalCompletions: completedCount,
      missedCount: loggedCount - completedCount
    };
  });

  // Sort habits by completion rate
  const sortedHabitStats = [...habitStats].sort((a, b) => b.completionRate - a.completionRate);
  
  const mostSuccessful = sortedHabitStats[0];
  const leastSuccessful = sortedHabitStats[sortedHabitStats.length - 1];

  // 2. Category radar data
  const getCategoryRadarData = () => {
    const categories = ["Health", "Mind", "Work", "Routine"];
    return categories.map((cat) => {
      const catHabits = habitStats.filter((h) => h.category === cat);
      const avgRate = catHabits.length > 0
        ? Math.round(catHabits.reduce((sum, h) => sum + h.completionRate, 0) / catHabits.length)
        : 0;
      return {
        subject: cat,
        A: avgRate,
        fullMark: 100
      };
    });
  };
  const categoryRadarData = getCategoryRadarData();

  // 3. Weekly Completion (Bar chart of daily score over last 7 days)
  const getWeeklyScores = () => {
    const dates = getRecentDates(7);
    return dates.map((dateStr) => {
      const displayDay = new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
      return {
        day: displayDay,
        score: calculateDailyScore(state.completions, dateStr, activeHabits)
      };
    });
  };
  const weeklyScores = getWeeklyScores();

  // Streaks
  const overallLongestStreak = habitStats.reduce((max, h) => Math.max(max, h.longestStreak), 0);
  const overallCurrentStreak = habitStats.reduce((max, h) => Math.max(max, h.currentStreak), 0);
  
  // Total missed logs across active habits
  const totalMissedCount = habitStats.reduce((sum, h) => sum + h.missedCount, 0);

  // Consistency Score (average of daily completion rates across all logged days)
  const getOverallConsistencyScore = () => {
    if (totalDaysLogCount === 0) return 0;
    let sum = 0;
    completionEntries.forEach(([dateStr]) => {
      sum += calculateDailyScore(state.completions, dateStr, activeHabits);
    });
    return Math.round(sum / totalDaysLogCount);
  };
  const consistencyScore = getOverallConsistencyScore();

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-black text-txt-primary">Analytics</h2>
        <p className="text-xs text-txt-secondary mt-1">
          Gain deeper insights into your daily discipline, category alignments, and habit completions.
        </p>
      </div>

      {/* Consistency Cards grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="border border-border-main bg-bg-card p-4 rounded-2xl shadow-premium">
          <span className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary">Consistency Score</span>
          <h3 className="text-xl font-black text-txt-primary tracking-tight mt-1">{consistencyScore}%</h3>
          <span className="text-[9px] text-txt-secondary mt-0.5 block">Average completion score</span>
        </div>

        <div className="border border-border-main bg-bg-card p-4 rounded-2xl shadow-premium">
          <span className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary">Longest Streak</span>
          <h3 className="text-xl font-black text-txt-primary tracking-tight mt-1">{overallLongestStreak} days</h3>
          <span className="text-[9px] text-txt-secondary mt-0.5 block">Record milestone</span>
        </div>

        <div className="border border-border-main bg-bg-card p-4 rounded-2xl shadow-premium">
          <span className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary">Current Streak</span>
          <h3 className="text-xl font-black text-txt-primary tracking-tight mt-1">{overallCurrentStreak} days</h3>
          <span className="text-[9px] text-txt-secondary mt-0.5 block">Active streak today</span>
        </div>

        <div className="border border-border-main bg-bg-card p-4 rounded-2xl shadow-premium">
          <span className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary">Missed Logs</span>
          <h3 className="text-xl font-black text-txt-primary tracking-tight mt-1">{totalMissedCount} instances</h3>
          <span className="text-[9px] text-txt-secondary mt-0.5 block">Across all active habits</span>
        </div>
      </div>

      {/* Charts split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly score (8 columns) */}
        <div className="lg:col-span-7 rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
            <BarChart3 size={14} className="text-accent" /> Weekly Progress Score
          </h3>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyScores}>
                <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(255,255,255,0.9)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "10px"
                  }}
                />
                <Bar dataKey="score" fill="var(--accent-color)" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Radar category split (5 columns) */}
        <div className="lg:col-span-5 rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
            <Compass size={14} className="text-accent" /> Category Alignment
          </h3>
          <div className="h-64 w-full flex items-center justify-center text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={categoryRadarData}>
                <PolarGrid stroke="var(--border-color)" />
                <PolarAngleAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="var(--text-tertiary)" fontSize={9} />
                <Radar
                  name="Category Completion"
                  dataKey="A"
                  stroke="var(--accent-color)"
                  fill="var(--accent-color)"
                  fillOpacity={0.25}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Habit performance grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Habit Completion list */}
        <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
            <Star size={14} className="text-yellow-500" /> Individual Habit Standings
          </h3>

          <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] pr-1">
            {sortedHabitStats.map((stat) => (
              <div key={stat.id} className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-txt-primary truncate max-w-[180px]">{stat.name}</span>
                  <span className="text-txt-secondary">{stat.completionRate}%</span>
                </div>
                <div className="flex items-center justify-between text-[9px] text-txt-tertiary">
                  <span>Category: {stat.category}</span>
                  <span>Streak: {stat.currentStreak}d (Best: {stat.longestStreak}d)</span>
                </div>
                {/* Visual bar */}
                <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      backgroundColor: stat.color,
                      width: `${stat.completionRate}%`
                    }}
                  />
                </div>
              </div>
            ))}

            {sortedHabitStats.length === 0 && (
              <span className="text-xs text-txt-tertiary italic text-center py-6">No habits tracked</span>
            )}
          </div>
        </div>

        {/* Most / Least successful widget */}
        <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col justify-between min-h-[260px]">
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary">Performance Highlights</h3>

            {/* Most successful */}
            {mostSuccessful && (
              <div className="flex items-start gap-3 border border-border-main p-3.5 rounded-xl bg-green-50/20 dark:bg-green-950/5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 dark:bg-green-950/40 text-green-600 dark:text-green-400 shrink-0">
                  <CheckCircle size={18} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-green-600 dark:text-green-400">
                    Highest Performer
                  </span>
                  <span className="text-xs font-bold text-txt-primary truncate mt-0.5">
                    {mostSuccessful.name}
                  </span>
                  <p className="text-[9px] text-txt-secondary mt-0.5">
                    Maintains a {mostSuccessful.completionRate}% success rate with a {mostSuccessful.longestStreak}-day best streak.
                  </p>
                </div>
              </div>
            )}

            {/* Least successful */}
            {leastSuccessful && leastSuccessful.id !== mostSuccessful?.id && (
              <div className="flex items-start gap-3 border border-border-main p-3.5 rounded-xl bg-amber-50/20 dark:bg-amber-950/5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 shrink-0">
                  <AlertTriangle size={18} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Growth Opportunity
                  </span>
                  <span className="text-xs font-bold text-txt-primary truncate mt-0.5">
                    {leastSuccessful.name}
                  </span>
                  <p className="text-[9px] text-txt-secondary mt-0.5">
                    Logged at {leastSuccessful.completionRate}% completion. Focus on this item to build alignment.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="text-[10px] text-txt-tertiary text-center border-t border-border-main pt-3 mt-4">
            📊 Stat calculations computed based on logs.
          </div>
        </div>
      </div>
    </div>
  );
};
