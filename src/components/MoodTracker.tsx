"use client";

import React, { useState } from "react";
import { useHabits } from "@/context/HabitContext";
import { getDateString, getRecentDates, getMonthDates } from "@/utils/dateUtils";
import { Smile, Sparkles, TrendingUp, AlertCircle, Calendar } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export const MoodTracker: React.FC = () => {
  const { state, logMood } = useHabits();
  const todayStr = getDateString(new Date());

  // Input states for today's mood log
  const todayLog = state.moodLogs[todayStr];
  const [selectedScore, setSelectedScore] = useState(todayLog?.score || 4);
  const [selectedEmoji, setSelectedEmoji] = useState(todayLog?.emoji || "🙂");
  const [note, setNote] = useState(todayLog?.note || "");

  const moodOptions = [
    { score: 5, emoji: "🤩", label: "Awesome" },
    { score: 4, emoji: "🙂", label: "Good" },
    { score: 3, emoji: "😐", label: "Neutral" },
    { score: 2, emoji: "🥱", label: "Tired" },
    { score: 1, emoji: "😔", label: "Down" }
  ];

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    logMood(todayStr, selectedScore, selectedEmoji, note);
  };

  // Recharts: Last 7 days mood trend
  const getWeeklyData = () => {
    const dates = getRecentDates(7);
    return dates.map((dateStr) => {
      const log = state.moodLogs[dateStr];
      const displayDay = new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
      return {
        day: displayDay,
        moodValue: log ? log.score : null
      };
    });
  };
  const weeklyData = getWeeklyData();

  // Mood calendar cells for this month
  const getMoodCalendarGrid = () => {
    const now = new Date();
    const dates = getMonthDates(now.getFullYear(), now.getMonth() + 1);
    return dates.map((dateStr) => {
      const log = state.moodLogs[dateStr];
      return {
        dateStr,
        dayNum: dateStr.split("-")[2],
        log
      };
    });
  };
  const gridCells = getMoodCalendarGrid();

  // Get historical mood notes list
  const recentLogsWithNotes = Object.entries(state.moodLogs)
    .filter(([_, log]) => log.note)
    .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
    .slice(0, 5);

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-black text-txt-primary">Mood Tracker</h2>
        <p className="text-xs text-txt-secondary mt-1">
          Record your emotional states daily and analyze patterns and correlations to optimize your habits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Logger Panel (4 columns) */}
        <div className="lg:col-span-4 rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col justify-between">
          <form onSubmit={handleSaveLog} className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 border-b border-border-main pb-2">
              <Smile size={14} className="text-pink-500" /> Log Today's Mood
            </h3>

            {/* Emoji Grid Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                How are you feeling?
              </label>
              <div className="grid grid-cols-5 gap-2">
                {moodOptions.map((item) => {
                  const isSelected = selectedScore === item.score;
                  return (
                    <button
                      key={item.score}
                      type="button"
                      onClick={() => {
                        setSelectedScore(item.score);
                        setSelectedEmoji(item.emoji);
                      }}
                      className={`flex flex-col items-center justify-center py-2.5 rounded-xl border transition-all ${
                        isSelected
                          ? "border-accent bg-accent-light text-accent shadow-sm"
                          : "border-border-main hover:border-txt-secondary"
                      }`}
                    >
                      <span className="text-xl mb-1">{item.emoji}</span>
                      <span className="text-[9px] font-semibold leading-none">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reflection Note */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                Add Reflection Notes
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What made you feel this way? Log events or notes..."
                rows={3}
                className="rounded-lg border border-border-main bg-bg-sidebar p-2.5 text-xs text-txt-primary focus:border-accent focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-accent py-2 text-xs font-bold text-white hover:bg-accent-hover shadow-sm transition-colors duration-200 mt-2"
            >
              {todayLog ? "Update Mood Log" : "Save Mood Log"}
            </button>
          </form>

          {/* Overall logged entries count */}
          <div className="border-t border-border-main pt-4 mt-6 text-center">
            <span className="text-[10px] font-semibold text-txt-tertiary">
              Total Logged Days: {Object.keys(state.moodLogs).length} days
            </span>
          </div>
        </div>

        {/* Trends & Calendar grids (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Line Trend chart */}
          <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
              <TrendingUp size={14} className="text-accent" /> Weekly Emotional Curve
            </h4>

            <div className="h-44 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(255,255,255,0.9)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px"
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="moodValue"
                    stroke="var(--accent-color)"
                    strokeWidth={3}
                    dot={{ stroke: "var(--accent-color)", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monthly Emoji Calendar */}
            <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
                <Calendar size={14} className="text-accent" /> Monthly Mood Board
              </h4>

              <div className="grid grid-cols-7 gap-1.5 pt-2">
                {gridCells.map((cell) => {
                  const isToday = cell.dateStr === todayStr;
                  return (
                    <div
                      key={cell.dateStr}
                      title={cell.log ? `Score: ${cell.log.score}/5\nNote: ${cell.log.note || "No comment"}` : ""}
                      className={`h-9 border border-border-main bg-bg-sidebar rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-txt-secondary transition-all relative ${
                        isToday ? "ring-2 ring-accent" : ""
                      }`}
                    >
                      <span className="text-[8px] font-bold text-txt-tertiary absolute top-0.5 left-1 select-none">
                        {cell.dayNum}
                      </span>
                      <span className="text-sm mt-1">{cell.log?.emoji || "·"}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent mood reflections list */}
            <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary">
                Recent Mood Reflections
              </h4>
              
              <div className="flex flex-col gap-2 overflow-y-auto max-h-[160px] pr-1">
                {recentLogsWithNotes.map(([dateStr, log]) => (
                  <div key={dateStr} className="border-b border-border-main last:border-b-0 pb-2 last:pb-0 flex flex-col gap-0.5 text-[10px]">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-txt-primary">
                        {new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>
                      <span className="font-semibold text-txt-secondary">{log.emoji} score: {log.score}</span>
                    </div>
                    <p className="text-txt-secondary leading-normal italic mt-0.5">
                      "{log.note}"
                    </p>
                  </div>
                ))}

                {recentLogsWithNotes.length === 0 && (
                  <div className="flex items-center justify-center h-28 text-txt-tertiary text-xs gap-1.5">
                    <AlertCircle size={14} /> Add comment notes to see list
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
