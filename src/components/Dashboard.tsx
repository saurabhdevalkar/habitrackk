"use client";

import React from "react";
import { useHabits } from "@/context/HabitContext";
import { getDateString, calculateDailyScore, calculateHabitStreaks } from "@/utils/dateUtils";
import { YearHeatmap } from "./YearHeatmap";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Zap,
  Award,
  CheckCircle,
  Clock,
  Moon,
  Smile,
  Calendar,
  Layers,
  ChevronRight
} from "lucide-react";
import { DynamicIcon } from "./ui/Icons";

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { state, toggleCompletion } = useHabits();
  const activeHabits = state.habits.filter((h) => !h.archived);
  
  const todayStr = getDateString(new Date());

  // Today completions counts
  const todayCompletions = state.completions[todayStr] || {};
  const completedTodayCount = activeHabits.filter((h) => todayCompletions[h.id]?.completed).length;
  const remainingTodayCount = activeHabits.length - completedTodayCount;
  const todayScore = calculateDailyScore(state.completions, todayStr, activeHabits);

  // Streak calculations
  let currentMaxStreak = 0;
  let bestMaxStreak = 0;
  activeHabits.forEach((habit) => {
    const { currentStreak, longestStreak } = calculateHabitStreaks(state.completions, habit.id, habit.createdAt);
    if (currentStreak > currentMaxStreak) currentMaxStreak = currentStreak;
    if (longestStreak > bestMaxStreak) bestMaxStreak = longestStreak;
  });

  // Average Sleep calculation
  const sleepEntries = Object.values(state.sleepLogs);
  const avgSleep = sleepEntries.length > 0
    ? (sleepEntries.reduce((sum, item) => sum + item.hours, 0) / sleepEntries.length).toFixed(1)
    : "0.0";

  // Mood Score average
  const moodEntries = Object.values(state.moodLogs);
  const avgMood = moodEntries.length > 0
    ? (moodEntries.reduce((sum, item) => sum + item.score, 0) / moodEntries.length).toFixed(1)
    : "0.0";

  const getMoodEmoji = (score: number) => {
    const s = Math.round(score);
    if (s >= 5) return "🤩";
    if (s >= 4) return "🙂";
    if (s >= 3) return "😐";
    if (s >= 2) return "🥱";
    return "😔";
  };

  // Weekly/Monthly scores
  const getPeriodScore = (days: number) => {
    let sum = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      sum += calculateDailyScore(state.completions, getDateString(d), activeHabits);
    }
    return Math.round(sum / days);
  };
  const weeklyScore = getPeriodScore(7);
  const monthlyScore = getPeriodScore(30);

  // Motion card configs
  const cardVariants = {
    hover: { y: -4, transition: { duration: 0.2, ease: "easeOut" } }
  } as const;

  const statCards = [
    {
      title: "Today's Score",
      value: `${todayScore}%`,
      sub: `${completedTodayCount}/${activeHabits.length} habits`,
      icon: <CheckCircle className="text-emerald-600 dark:text-emerald-400" size={18} />,
      bg: "bg-emerald-50/50 dark:bg-emerald-950/10",
      tab: "tracker"
    },
    {
      title: "Current Streak",
      value: `${currentMaxStreak} days`,
      sub: "Active habit streak",
      icon: <Zap className="text-amber-500" size={18} />,
      bg: "bg-amber-50/50 dark:bg-amber-950/10",
      tab: "tracker"
    },
    {
      title: "Best Streak",
      value: `${bestMaxStreak} days`,
      sub: "All-time record",
      icon: <Award className="text-indigo-500" size={18} />,
      bg: "bg-indigo-50/50 dark:bg-indigo-950/10",
      tab: "tracker"
    },
    {
      title: "Weekly Consistency",
      value: `${weeklyScore}%`,
      sub: "Past 7 days avg",
      icon: <TrendingUp className="text-blue-500" size={18} />,
      bg: "bg-blue-50/50 dark:bg-blue-950/10",
      tab: "analytics"
    },
    {
      title: "Sleep Average",
      value: `${avgSleep} hrs`,
      sub: "All logged entries",
      icon: <Moon className="text-purple-500" size={18} />,
      bg: "bg-purple-50/50 dark:bg-purple-950/10",
      tab: "sleep"
    },
    {
      title: "Mood Index",
      value: `${avgMood} ${getMoodEmoji(parseFloat(avgMood))}`,
      sub: "Average emotion index",
      icon: <Smile className="text-pink-500" size={18} />,
      bg: "bg-pink-50/50 dark:bg-pink-950/10",
      tab: "mood"
    }
  ];

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Welcome Title */}
      <div>
        <h2 className="text-2xl font-black tracking-tight text-txt-primary">
          Welcome Back, Saurabh
        </h2>
        <p className="text-xs text-txt-secondary mt-1">
          Here is your visual overview. Keep building your streaks and complete today's remaining habits!
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card) => (
          <motion.div
            key={card.title}
            variants={cardVariants}
            whileHover="hover"
            onClick={() => setActiveTab(card.tab)}
            className="cursor-pointer border border-border-main bg-bg-card p-4 rounded-2xl shadow-premium flex flex-col justify-between min-h-[100px]"
          >
            <div className="flex justify-between items-start">
              <span className="text-[11px] font-bold uppercase tracking-wider text-txt-secondary">
                {card.title}
              </span>
              <div className={`p-2 rounded-xl ${card.bg}`}>{card.icon}</div>
            </div>
            <div className="mt-2">
              <span className="text-xl font-black text-txt-primary tracking-tight">
                {card.value}
              </span>
              <span className="block text-[10px] text-txt-tertiary font-semibold mt-0.5">
                {card.sub}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main split widget panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Checklist (8 cols) */}
        <div className="lg:col-span-8 flex flex-col border border-border-main bg-bg-card rounded-2xl p-5 shadow-premium">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
              <Layers size={14} className="text-accent" /> Today's Checklist
            </h3>
            <button
              onClick={() => setActiveTab("tracker")}
              className="text-xs font-bold text-accent hover:underline flex items-center gap-0.5"
            >
              Spreadsheet View <ChevronRight size={14} />
            </button>
          </div>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[300px] pr-1">
            {activeHabits.map((habit) => {
              const log = todayCompletions[habit.id];
              const isCompleted = log?.completed || false;
              const val = log?.value || 0;

              return (
                <div
                  key={habit.id}
                  onClick={() => {
                    if (habit.target === 1) {
                      toggleCompletion(todayStr, habit.id);
                    }
                  }}
                  className={`flex items-center justify-between border border-border-main p-3 rounded-xl cursor-pointer hover:bg-bg-sidebar transition-colors ${
                    isCompleted ? "bg-bg-sidebar/50" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-lg shadow-sm"
                      style={{ backgroundColor: `${habit.color}15`, color: habit.color }}
                    >
                      <DynamicIcon name={habit.icon} size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className={`text-xs font-bold ${isCompleted ? "line-through text-txt-secondary" : "text-txt-primary"}`}>
                        {habit.name}
                      </span>
                      <span className="text-[9px] text-txt-tertiary font-medium">
                        {habit.category}
                      </span>
                    </div>
                  </div>

                  {habit.target === 1 ? (
                    // Simple Checkbox
                    <div
                      className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${
                        isCompleted
                          ? "border-transparent text-white"
                          : "border-border-main hover:border-txt-secondary"
                      }`}
                      style={{
                        backgroundColor: isCompleted ? habit.color : "transparent"
                      }}
                    >
                      {isCompleted && <DynamicIcon name="Check" size={13} strokeWidth={3} />}
                    </div>
                  ) : (
                    // Numeric Tracker with inline buttons
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => toggleCompletion(todayStr, habit.id, Math.max(0, val - 1))}
                        className="h-6 w-6 border border-border-main hover:bg-bg-sidebar rounded flex items-center justify-center text-xs font-bold text-txt-secondary"
                      >
                        -
                      </button>
                      <span className="text-xs font-black min-w-[32px] text-center text-txt-primary">
                        {val}/{habit.target} <span className="text-[9px] font-normal text-txt-secondary">{habit.unit}</span>
                      </span>
                      <button
                        onClick={() => toggleCompletion(todayStr, habit.id, Math.min(habit.target, val + 1))}
                        className="h-6 w-6 border border-border-main hover:bg-bg-sidebar rounded flex items-center justify-center text-xs font-bold text-txt-secondary"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {activeHabits.length === 0 && (
              <p className="text-xs text-txt-secondary text-center py-6">
                No active habits! Create a new habit using the "Add Habit" button in the top right.
              </p>
            )}
          </div>
        </div>

        {/* Highlight widgets (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Quick Sleep widget */}
          <div
            onClick={() => setActiveTab("sleep")}
            className="flex-1 cursor-pointer border border-border-main bg-bg-card rounded-2xl p-5 shadow-premium hover:border-accent transition-all flex flex-col justify-between"
          >
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
                <Moon size={14} className="text-purple-500" /> Sleep Log Status
              </h4>
              <p className="text-xs text-txt-secondary mt-2">
                {state.sleepLogs[todayStr]
                  ? `Logged today: ${state.sleepLogs[todayStr].hours} hrs (${state.sleepLogs[todayStr].quality})`
                  : "Not logged yet today. Tap to track your sleep duration & quality."}
              </p>
            </div>
            <div className="flex justify-end text-xs font-bold text-accent mt-3">
              Go to sleep logs →
            </div>
          </div>

          {/* Quick Mood widget */}
          <div
            onClick={() => setActiveTab("mood")}
            className="flex-1 cursor-pointer border border-border-main bg-bg-card rounded-2xl p-5 shadow-premium hover:border-accent transition-all flex flex-col justify-between"
          >
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
                <Smile size={14} className="text-pink-500" /> Mood Log Status
              </h4>
              <p className="text-xs text-txt-secondary mt-2">
                {state.moodLogs[todayStr]
                  ? `Logged today: ${state.moodLogs[todayStr].emoji} (${state.moodLogs[todayStr].note || "No comments"})`
                  : "How are you feeling today? Tap to select your emoji & record notes."}
              </p>
            </div>
            <div className="flex justify-end text-xs font-bold text-accent mt-3">
              Go to mood logs →
            </div>
          </div>
        </div>
      </div>

      {/* Heatmap Widget (Full width) */}
      <YearHeatmap year={new Date().getFullYear()} />
    </div>
  );
};
