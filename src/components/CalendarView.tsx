"use client";

import React, { useState } from "react";
import { useHabits } from "@/context/HabitContext";
import { getCalendarMonthGrid, getDateString, calculateDailyScore } from "@/utils/dateUtils";
import { ChevronLeft, ChevronRight, X, Clock, Smile, Moon, CheckCircle2, AlertCircle } from "lucide-react";
import { DynamicIcon } from "./ui/Icons";

interface CalendarViewProps {
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth
}) => {
  const { state } = useHabits();
  const activeHabits = state.habits.filter((h) => !h.archived);

  // States
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Grid dates (includes padding days)
  const gridCells = getCalendarMonthGrid(selectedYear, selectedMonth);

  // Detailed drawer info for the selected date
  const getDayDetails = (dateStr: string) => {
    const score = calculateDailyScore(state.completions, dateStr, activeHabits);
    const dayCompletions = state.completions[dateStr] || {};
    const sleep = state.sleepLogs[dateStr];
    const mood = state.moodLogs[dateStr];
    
    // Linked note for this date
    const note = state.notes.find((n) => n.dateStr === dateStr);

    const completed: typeof activeHabits = [];
    const missed: typeof activeHabits = [];

    activeHabits.forEach((habit) => {
      if (dayCompletions[habit.id]?.completed) {
        completed.push(habit);
      } else {
        missed.push(habit);
      }
    });

    return { score, completed, missed, sleep, mood, note };
  };

  const details = selectedDate ? getDayDetails(selectedDate) : null;

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Calendar Grid Area */}
      <div className="flex-1 p-6 overflow-y-auto flex flex-col">
        {/* Month Selector header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-black text-txt-primary">Monthly Calendar</h2>
            <p className="text-xs text-txt-secondary mt-1">
              Select any day to inspect completed habits, logged mood, sleep, or journal entries.
            </p>
          </div>

          <div className="flex items-center gap-2 border border-border-main rounded-xl p-1 bg-bg-card shadow-sm">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-bold text-txt-primary px-3 min-w-[120px] text-center">
              {months[selectedMonth - 1]} {selectedYear}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Calendar Grid table */}
        <div className="flex-1 rounded-2xl border border-border-main bg-bg-card shadow-premium overflow-hidden flex flex-col">
          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-border-main bg-bg-sidebar py-2.5 text-center text-xs font-bold uppercase tracking-wider text-txt-tertiary">
            {daysOfWeek.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          {/* Days cells */}
          <div className="flex-1 grid grid-cols-7 divide-x divide-y divide-border-main border-collapse min-h-[350px]">
            {gridCells.map((dateObj, idx) => {
              const dateStr = getDateString(dateObj);
              const score = calculateDailyScore(state.completions, dateStr, activeHabits);
              const moodLog = state.moodLogs[dateStr];
              
              const isCurrentMonth = dateObj.getMonth() === selectedMonth - 1;
              const isToday = dateStr === getDateString(new Date());
              const isSelected = selectedDate === dateStr;

              // Color rings
              let circleColorClass = "border-gray-200 dark:border-zinc-800";
              let fillPercent = score;
              if (score > 0) {
                if (score === 100) circleColorClass = "border-accent stroke-accent";
                else if (score >= 50) circleColorClass = "border-accent/60 stroke-accent/60";
                else circleColorClass = "border-accent/30 stroke-accent/30";
              }

              return (
                <div
                  key={idx}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`p-2 flex flex-col justify-between items-start cursor-pointer hover:bg-bg-sidebar transition-colors min-h-[70px] relative ${
                    isCurrentMonth ? "bg-bg-card" : "bg-bg-sidebar/30 text-txt-tertiary"
                  } ${isToday ? "ring-2 ring-accent/30 ring-inset" : ""} ${
                    isSelected ? "bg-accent-light/20" : ""
                  }`}
                >
                  <div className="flex justify-between w-full">
                    {/* Day number */}
                    <span
                      className={`text-xs font-black ${
                        isToday ? "bg-accent text-white px-1.5 py-0.5 rounded-md text-[10px]" : "text-txt-primary"
                      }`}
                    >
                      {dateObj.getDate()}
                    </span>

                    {/* Mood emoji inside cell */}
                    {moodLog && (
                      <span className="text-xs" title={`Mood: ${moodLog.score}/5`}>
                        {moodLog.emoji}
                      </span>
                    )}
                  </div>

                  {/* Completion indicator */}
                  {isCurrentMonth && activeHabits.length > 0 && score > 0 && (
                    <div className="mt-2 flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-accent" style={{ opacity: score / 100 }} />
                      <span className="text-[9px] font-bold text-txt-secondary">{score}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slide-over Side Drawer (Width 96, overlaps or shrinks main area depending on layout) */}
      {selectedDate && details && (
        <div className="w-96 border-l border-border-main bg-bg-card p-6 overflow-y-auto flex flex-col gap-6 shadow-premium animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-sm font-black text-txt-primary">
                {new Date(selectedDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                })}
              </h3>
              <p className="text-[10px] font-bold uppercase tracking-wider text-accent mt-0.5">
                Daily Completion: {details.score}%
              </p>
            </div>
            <button
              onClick={() => setSelectedDate(null)}
              className="p-1 rounded-md text-txt-tertiary hover:text-txt-secondary hover:bg-bg-sidebar"
            >
              <X size={16} />
            </button>
          </div>

          {/* Sleep & Mood Details */}
          <div className="grid grid-cols-2 gap-4">
            {/* Sleep Summary */}
            <div className="rounded-xl border border-border-main p-3 bg-bg-sidebar flex flex-col gap-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1">
                <Moon size={10} className="text-purple-500" /> Sleep
              </span>
              {details.sleep ? (
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-txt-primary">
                    {details.sleep.hours} Hours
                  </span>
                  <span className="text-[9px] text-txt-secondary capitalize">
                    Quality: {details.sleep.quality}
                  </span>
                </div>
              ) : (
                <span className="text-[10px] text-txt-tertiary italic mt-1">No sleep logged</span>
              )}
            </div>

            {/* Mood Summary */}
            <div className="rounded-xl border border-border-main p-3 bg-bg-sidebar flex flex-col gap-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1">
                <Smile size={10} className="text-pink-500" /> Mood
              </span>
              {details.mood ? (
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-txt-primary flex items-center gap-1">
                    {details.mood.emoji} Score: {details.mood.score}/5
                  </span>
                  {details.mood.note && (
                    <span className="text-[9px] text-txt-secondary truncate mt-0.5" title={details.mood.note}>
                      "{details.mood.note}"
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] text-txt-tertiary italic mt-1">No mood logged</span>
              )}
            </div>
          </div>

          {/* Journal Linked */}
          {details.note && (
            <div className="rounded-xl border border-border-main p-3.5 bg-bg-sidebar flex flex-col gap-1.5">
              <span className="text-[9px] font-bold uppercase tracking-wider text-txt-tertiary">
                Linked Journal Note
              </span>
              <span className="text-xs font-bold text-txt-primary truncate">
                {details.note.title}
              </span>
              <p className="text-[10px] text-txt-secondary line-clamp-3 leading-relaxed">
                {details.note.content.replace(/#+\s/g, "")}
              </p>
            </div>
          )}

          {/* Habits Log Lists */}
          <div className="flex flex-col gap-4">
            {/* Completed */}
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-bold uppercase tracking-wider text-txt-secondary flex items-center gap-1">
                <CheckCircle2 size={11} className="text-emerald-500" /> Completed ({details.completed.length})
              </span>
              <div className="flex flex-col gap-1.5">
                {details.completed.map((h) => (
                  <div key={h.id} className="flex items-center gap-2 text-xs font-medium text-txt-primary pl-1">
                    <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: h.color }} />
                    <DynamicIcon name={h.icon} size={12} className="text-txt-secondary" />
                    <span>{h.name}</span>
                  </div>
                ))}
                {details.completed.length === 0 && (
                  <span className="text-[10px] text-txt-tertiary italic pl-1">None completed</span>
                )}
              </div>
            </div>

            {/* Missed */}
            <div className="flex flex-col gap-2">
              <span className="text-[9px] font-bold uppercase tracking-wider text-txt-secondary flex items-center gap-1">
                <AlertCircle size={11} className="text-red-400" /> Missed ({details.missed.length})
              </span>
              <div className="flex flex-col gap-1.5">
                {details.missed.map((h) => (
                  <div key={h.id} className="flex items-center gap-2 text-xs font-medium text-txt-secondary pl-1 opacity-60">
                    <div className="h-1.5 w-1.5 rounded-full bg-gray-300 dark:bg-zinc-700" />
                    <DynamicIcon name={h.icon} size={12} />
                    <span>{h.name}</span>
                  </div>
                ))}
                {details.missed.length === 0 && (
                  <span className="text-[10px] text-txt-tertiary italic pl-1">None missed! Perfect score!</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
