"use client";

import React, { useState } from "react";
import { useHabits } from "@/context/HabitContext";
import { getDateString, getRecentDates } from "@/utils/dateUtils";
import { Moon, Sparkles, TrendingUp, AlertCircle } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export const SleepTracker: React.FC = () => {
  const { state, logSleep } = useHabits();
  const todayStr = getDateString(new Date());

  // Input states for today's sleep log
  const todayLog = state.sleepLogs[todayStr];
  const [hours, setHours] = useState(todayLog?.hours || 8);
  const [quality, setQuality] = useState<"poor" | "fair" | "good" | "excellent">(
    todayLog?.quality || "good"
  );
  const [notes, setNotes] = useState(todayLog?.notes || "");

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    logSleep(todayStr, hours, quality, notes);
  };

  // Recharts Data Helpers
  // 1. Last 7 Days (Weekly Chart)
  const getWeeklyData = () => {
    const dates = getRecentDates(7);
    return dates.map((dateStr) => {
      const log = state.sleepLogs[dateStr];
      const displayDay = new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });
      return {
        day: displayDay,
        hours: log ? log.hours : 0
      };
    });
  };
  const weeklyData = getWeeklyData();

  // 2. Last 30 Days (Monthly Chart)
  const getMonthlyData = () => {
    const dates = getRecentDates(30);
    return dates.map((dateStr) => {
      const log = state.sleepLogs[dateStr];
      const displayDate = new Date(dateStr).toLocaleDateString("en-US", { day: "numeric", month: "short" });
      return {
        date: displayDate,
        hours: log ? log.hours : 0
      };
    });
  };
  const monthlyData = getMonthlyData();

  // 3. Sleep Quality breakdown (Pie chart)
  const getQualityBreakdown = () => {
    const logs = Object.values(state.sleepLogs);
    const counts = { poor: 0, fair: 0, good: 0, excellent: 0 };
    logs.forEach((log) => {
      counts[log.quality]++;
    });
    return [
      { name: "Excellent", value: counts.excellent, color: "#10B981" },
      { name: "Good", value: counts.good, color: "#3B82F6" },
      { name: "Fair", value: counts.fair, color: "#F59E0B" },
      { name: "Poor", value: counts.poor, color: "#EF4444" }
    ].filter((item) => item.value > 0);
  };
  const qualityData = getQualityBreakdown();

  // Stats calculation
  const sleepLogsList = Object.values(state.sleepLogs);
  const avgHours = sleepLogsList.length > 0
    ? (sleepLogsList.reduce((sum, item) => sum + item.hours, 0) / sleepLogsList.length).toFixed(1)
    : "0.0";

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-black text-txt-primary">Sleep Tracker</h2>
        <p className="text-xs text-txt-secondary mt-1">
          Monitor your sleep metrics, evaluate rest quality, and track sleep duration trends over time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Logger Widget (4 columns) */}
        <div className="lg:col-span-4 rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col justify-between">
          <form onSubmit={handleSaveLog} className="flex flex-col gap-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 border-b border-border-main pb-2">
              <Moon size={14} className="text-purple-500" /> Log Today's Sleep
            </h3>

            {/* Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-txt-secondary">Hours Slept</span>
                <span className="text-accent font-black text-sm">{hours} hrs</span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                step="0.5"
                value={hours}
                onChange={(e) => setHours(parseFloat(e.target.value))}
                className="w-full accent-accent cursor-pointer mt-1"
              />
            </div>

            {/* Quality buttons */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                Sleep Quality
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "poor", label: "Poor 🥱" },
                  { name: "fair", label: "Fair 😐" },
                  { name: "good", label: "Good 🙂" },
                  { name: "excellent", label: "Excellent 🤩" }
                ].map((item) => {
                  const isSelected = quality === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setQuality(item.name as any)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                        isSelected
                          ? "border-accent bg-accent-light text-accent shadow-sm"
                          : "border-border-main hover:border-txt-secondary"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                Log Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Felt rested, woke up once..."
                className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-xs text-txt-primary focus:border-accent focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-accent py-2 text-xs font-bold text-white hover:bg-accent-hover shadow-sm transition-colors duration-200 mt-2"
            >
              {todayLog ? "Update Sleep Log" : "Save Sleep Log"}
            </button>
          </form>

          {/* Quick Average sleep box */}
          <div className="border-t border-border-main pt-4 mt-6 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-txt-tertiary">
                Average Sleep
              </span>
              <span className="text-lg font-black text-txt-primary mt-0.5">{avgHours} hours</span>
            </div>
            <span className="text-[10px] text-txt-secondary">
              Logged across {sleepLogsList.length} days
            </span>
          </div>
        </div>

        {/* Charts & Analytics (8 columns) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Weekly Bar Chart */}
          <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5">
              <TrendingUp size={14} className="text-accent" /> Weekly Duration Trend
            </h4>

            <div className="h-56 w-full text-xs font-bold">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <XAxis dataKey="day" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[0, 12]} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(255,255,255,0.9)",
                      border: "1px solid #e5e7eb",
                      borderRadius: "10px"
                    }}
                  />
                  <Bar dataKey="hours" fill="var(--accent-color)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Trend & Quality split grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monthly Line Chart */}
            <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary">
                Monthly Sleep Curve
              </h4>
              <div className="h-44 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <XAxis dataKey="date" hide />
                    <YAxis domain={[4, 12]} hide />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="hours"
                      stroke="var(--accent-color)"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Quality Pie Chart */}
            <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary">
                Sleep Quality Distribution
              </h4>
              {qualityData.length > 0 ? (
                <div className="h-44 w-full flex items-center justify-between">
                  <div className="w-1/2 h-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={qualityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={30}
                          outerRadius={50}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {qualityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Legend list */}
                  <div className="w-1/2 flex flex-col gap-1.5 justify-center">
                    {qualityData.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[10px] font-bold text-txt-secondary">
                        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                        <span>{item.name}: {item.value} days</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-44 flex items-center justify-center text-txt-tertiary text-xs gap-1.5">
                  <AlertCircle size={14} /> Log entries to build chart
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
