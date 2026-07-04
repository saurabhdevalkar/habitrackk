"use client";

import React, { useState } from "react";
import { useHabits } from "@/context/HabitContext";
import { getDateString, calculateDailyScore, calculateHabitStreaks, getRecentDates } from "@/utils/dateUtils";
import { Award, Zap, Calendar, Target, Sparkles, TrendingUp, BarChart3, Moon, Smile } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";

export const RightPanel: React.FC = () => {
  const { state } = useHabits();
  const [activeReportTab, setActiveReportTab] = useState<"habits" | "sleep" | "mood">("habits");
  
  const activeHabits = state.habits.filter((h) => !h.archived);
  const todayStr = getDateString(new Date());

  // 1. Today's Score
  const todayScore = calculateDailyScore(state.completions, todayStr, activeHabits);

  // 2. Weekly Progress
  const getWeeklyProgress = () => {
    let sum = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      sum += calculateDailyScore(state.completions, getDateString(d), activeHabits);
    }
    return Math.round(sum / 7);
  };
  const weeklyProgress = getWeeklyProgress();

  // 3. Monthly Progress
  const getMonthlyProgress = () => {
    let sum = 0;
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      sum += calculateDailyScore(state.completions, getDateString(d), activeHabits);
    }
    return Math.round(sum / 30);
  };
  const monthlyProgress = getMonthlyProgress();

  // 4. Year Progress (Time Elapsed)
  const getYearProgress = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay) + 1;
    const totalDays = (now.getFullYear() % 4 === 0) ? 366 : 365;
    return {
      dayOfYear,
      totalDays,
      percent: Math.round((dayOfYear / totalDays) * 100)
    };
  };
  const yearProg = getYearProgress();

  // 5. Streaks & Milestones
  const getOverallLongestStreak = () => {
    let longest = 0;
    activeHabits.forEach((habit) => {
      const { longestStreak } = calculateHabitStreaks(state.completions, habit.id, habit.createdAt);
      if (longestStreak > longest) {
        longest = longestStreak;
      }
    });
    return longest;
  };
  const longestStreak = getOverallLongestStreak();

  // 6. Current active Goal
  const activeGoal = state.goals.filter((g) => !g.completed)[0] || state.goals[0];

  // 7. Last 7 Days Weekly Report Data
  const getWeeklyReportData = () => {
    const dates = getRecentDates(7);
    return dates.map((dateStr) => {
      const dateObj = new Date(dateStr);
      const displayDay = dateObj.toLocaleDateString("en-US", { weekday: "narrow" });
      const score = calculateDailyScore(state.completions, dateStr, activeHabits);
      
      const sleepLog = state.sleepLogs[dateStr];
      const sleepHrs = sleepLog ? sleepLog.hours : 0;
      
      const moodLog = state.moodLogs[dateStr];
      const moodVal = moodLog ? moodLog.score : 0;
      
      return {
        day: displayDay,
        habits: score,
        sleep: sleepHrs,
        mood: moodVal,
        dateStr
      };
    });
  };
  const weeklyReportData = getWeeklyReportData();

  // Circular progress SVG setup
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (todayScore / 100) * circumference;

  return (
    <aside className="w-80 border-l border-border-main bg-bg-base p-5 overflow-y-auto hidden xl:flex flex-col gap-5 select-none scrollbar-thin">
      
      {/* Improved Today's Circle Score */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium text-center relative overflow-hidden group">
        {/* Subtle background glow when completed */}
        {todayScore === 100 && (
          <div className="absolute inset-0 bg-accent/5 blur-xl pointer-events-none transition-all" />
        )}
        
        <span className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary mb-3 flex items-center gap-1">
          <Sparkles size={11} className="text-yellow-500" /> Today's Goal
        </span>

        <div className="relative flex items-center justify-center">
          <svg className="h-32 w-32 transform -rotate-90">
            {/* Background ring */}
            <circle
              cx="64"
              cy="64"
              r={radius}
              className="stroke-gray-100 dark:stroke-zinc-800/80"
              strokeWidth="9"
              fill="transparent"
            />
            {/* Active ring */}
            <motion.circle
              cx="64"
              cy="64"
              r={radius}
              className="stroke-accent"
              strokeWidth="9"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-txt-primary tracking-tighter">{todayScore}%</span>
            <span className="text-[9px] font-bold text-txt-tertiary uppercase tracking-wider">Completed</span>
          </div>
        </div>

        <p className="text-[11px] text-txt-secondary mt-3.5 leading-relaxed max-w-[200px] font-medium">
          {todayScore === 100
            ? "🤩 Perfect day achieved! Fantastic job!"
            : todayScore >= 75
            ? "🚀 Almost there! Keep it going!"
            : todayScore >= 50
            ? "⚡ Halfway! You are doing great."
            : todayScore > 0
            ? "👍 You started! Every step counts."
            : "💤 Tap checkbox in tracker to start!"}
        </p>
      </div>

      {/* NEW: Weekly Report Section */}
      <div className="rounded-2xl border border-border-main bg-bg-card p-4 shadow-premium flex flex-col gap-3">
        <div className="flex justify-between items-center border-b border-border-main/55 pb-2">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
            <BarChart3 size={12} className="text-accent" /> Weekly Report
          </h4>
          
          {/* Chart toggles */}
          <div className="flex bg-bg-sidebar border border-border-main rounded-lg p-0.5 text-[9px] font-bold text-txt-secondary">
            <button
              onClick={() => setActiveReportTab("habits")}
              className={`px-1.5 py-0.5 rounded ${
                activeReportTab === "habits" ? "bg-bg-card text-accent shadow-sm" : "hover:text-txt-primary"
              }`}
            >
              Habits
            </button>
            <button
              onClick={() => setActiveReportTab("sleep")}
              className={`px-1.5 py-0.5 rounded ${
                activeReportTab === "sleep" ? "bg-bg-card text-accent shadow-sm" : "hover:text-txt-primary"
              }`}
            >
              Sleep
            </button>
            <button
              onClick={() => setActiveReportTab("mood")}
              className={`px-1.5 py-0.5 rounded ${
                activeReportTab === "mood" ? "bg-bg-card text-accent shadow-sm" : "hover:text-txt-primary"
              }`}
            >
              Mood
            </button>
          </div>
        </div>

        {/* Dynamic Chart Container */}
        <div className="h-32 w-full text-[10px] relative">
          <ResponsiveContainer width="100%" height="100%">
            {activeReportTab === "habits" ? (
              // Habit Completions (Bar Chart)
              <BarChart data={weeklyReportData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-color)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--accent-color)" stopOpacity={0.35} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="var(--text-tertiary)" fontSize={9} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} stroke="var(--text-tertiary)" fontSize={8} />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.02)" }}
                  contentStyle={{
                    background: "var(--card-background)",
                    borderColor: "var(--border-color)",
                    borderRadius: "8px",
                    fontSize: "9px"
                  }}
                  formatter={(val: number) => [`${val}%`, "Completions"]}
                />
                <Bar dataKey="habits" fill="url(#barGrad)" radius={[3, 3, 0, 0]} maxBarSize={16} />
              </BarChart>
            ) : activeReportTab === "sleep" ? (
              // Sleep hours (Area Chart - Line + Fill)
              <AreaChart data={weeklyReportData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <defs>
                  <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="var(--text-tertiary)" fontSize={9} />
                <YAxis domain={[4, 12]} tickLine={false} axisLine={false} stroke="var(--text-tertiary)" fontSize={8} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card-background)",
                    borderColor: "var(--border-color)",
                    borderRadius: "8px",
                    fontSize: "9px"
                  }}
                  formatter={(val: number) => [`${val} hrs`, "Duration"]}
                />
                <Area type="monotone" dataKey="sleep" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#sleepGrad)" />
              </AreaChart>
            ) : (
              // Mood score (Line Chart)
              <LineChart data={weeklyReportData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                <XAxis dataKey="day" tickLine={false} axisLine={false} stroke="var(--text-tertiary)" fontSize={9} />
                <YAxis domain={[1, 5]} ticks={[1, 3, 5]} tickLine={false} axisLine={false} stroke="var(--text-tertiary)" fontSize={8} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card-background)",
                    borderColor: "var(--border-color)",
                    borderRadius: "8px",
                    fontSize: "9px"
                  }}
                  formatter={(val: number) => [`${val}/5`, "Mood"]}
                />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="#EC4899"
                  strokeWidth={2}
                  dot={{ fill: "#EC4899", r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Progress Bars (Weekly, Monthly, Year) */}
      <div className="rounded-2xl border border-border-main bg-bg-card p-4 shadow-premium flex flex-col gap-3">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 pb-1 border-b border-border-main/55">
          <TrendingUp size={12} className="text-accent" /> Progress Trends
        </h4>

        {/* Weekly */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-txt-secondary">Weekly Score</span>
            <span className="text-txt-primary">{weeklyProgress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-zinc-800/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${weeklyProgress}%` }}
            />
          </div>
        </div>

        {/* Monthly */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-txt-secondary">Monthly Score</span>
            <span className="text-txt-primary">{monthlyProgress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-zinc-800/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${monthlyProgress}%` }}
            />
          </div>
        </div>

        {/* Year Progress */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] font-semibold">
            <span className="text-txt-secondary">Year Elapsed</span>
            <span className="text-txt-primary">
              {yearProg.percent}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-zinc-800/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${yearProg.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Statistics (Longest Streak, Best Month) */}
      <div className="rounded-2xl border border-border-main bg-bg-card p-4 shadow-premium flex flex-col gap-3">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 pb-1 border-b border-border-main/55">
          <Sparkles size={12} className="text-yellow-500" /> Quick Stats
        </h4>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 shrink-0">
            <Zap size={15} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-txt-secondary leading-none">Best Streak</span>
            <span className="text-xs font-bold text-txt-primary mt-1">{longestStreak} days</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 shrink-0">
            <Calendar size={15} />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-txt-secondary leading-none">Month Avg</span>
            <span className="text-xs font-bold text-txt-primary mt-1">{monthlyProgress}%</span>
          </div>
        </div>
      </div>

      {/* Current Active Goal */}
      {activeGoal && (
        <div className="rounded-2xl border border-border-main bg-bg-card p-4 shadow-premium flex flex-col gap-3">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 pb-1 border-b border-border-main/55">
            <Target size={12} className="text-accent" /> Active Goal
          </h4>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-txt-primary truncate">
              {activeGoal.title}
            </span>
            <span className="text-[9px] text-txt-tertiary font-bold tracking-wide mt-0.5">
              Target: {activeGoal.targetDate}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex justify-between text-[11px] font-semibold text-txt-secondary">
              <span>Progress</span>
              <span>
                {activeGoal.currentValue}/{activeGoal.targetValue} {activeGoal.unit}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-zinc-800/80 overflow-hidden">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{
                  width: `${Math.min(
                    Math.round((activeGoal.currentValue / activeGoal.targetValue) * 100),
                    100
                  )}%`
                }}
              />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

