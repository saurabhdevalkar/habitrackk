"use client";

import React, { useState } from "react";
import { useHabits } from "@/context/HabitContext";
import { getYearDates, getDateString, calculateDailyScore } from "@/utils/dateUtils";

interface YearHeatmapProps {
  year: number;
}

export const YearHeatmap: React.FC<YearHeatmapProps> = ({ year }) => {
  const { state } = useHabits();
  const activeHabits = state.habits.filter((h) => !h.archived);

  // Generate all 365/366 dates for the year
  const allYearDates = getYearDates(year);

  // Group dates by week (starting on Sunday)
  const columns: string[][] = [];
  let currentWeek: string[] = [];

  // Pad the first week if January 1st is not a Sunday
  const firstDate = new Date(year, 0, 1);
  const firstDayOfWeek = firstDate.getDay(); // 0 is Sunday, 6 is Saturday
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push(""); // empty padding cell
  }

  allYearDates.forEach((dateStr) => {
    if (currentWeek.length === 7) {
      columns.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(dateStr);
  });

  // Push the final week
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push("");
    }
    columns.push(currentWeek);
  }

  // Tooltip tracking state
  const [hoveredDay, setHoveredDay] = useState<{
    dateStr: string;
    score: number;
    completed: number;
    total: number;
    x: number;
    y: number;
  } | null>(null);

  // Calculate cell color based on score
  const getCellColorClass = (score: number, dateStr: string) => {
    if (!dateStr) return "bg-transparent";
    if (score === 0) return "bg-gray-100 dark:bg-zinc-800/60";
    if (score <= 25) return "bg-accent/20";
    if (score <= 50) return "bg-accent/40";
    if (score <= 75) return "bg-accent/70";
    return "bg-accent text-white"; // 100%
  };

  const handleCellHover = (e: React.MouseEvent, dateStr: string) => {
    if (!dateStr) return;
    const score = calculateDailyScore(state.completions, dateStr, activeHabits);
    const dayCompletions = state.completions[dateStr] || {};
    let completedCount = 0;
    activeHabits.forEach((h) => {
      if (dayCompletions[h.id]?.completed) {
        completedCount++;
      }
    });

    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setHoveredDay({
      dateStr,
      score,
      completed: completedCount,
      total: activeHabits.length,
      x: rect.left + window.scrollX - 70,
      y: rect.top + window.scrollY - 75
    });
  };

  const dayLabels = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="relative overflow-x-auto p-4 border border-border-main bg-bg-card rounded-2xl shadow-premium">
      <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary mb-4">
        {year} Contribution Heatmap
      </h3>

      <div className="flex gap-2 select-none min-w-[760px]">
        {/* Day labels (vertical column) */}
        <div className="flex flex-col justify-between text-[9px] text-txt-tertiary w-6 pb-2 pt-4">
          <span>Su</span>
          <span>Tu</span>
          <span>Th</span>
          <span>Sa</span>
        </div>

        {/* Heatmap Grid */}
        <div className="flex-1 flex flex-col gap-1">
          {/* Month labels */}
          <div className="flex text-[9px] text-txt-tertiary h-4 relative">
            {months.map((m, index) => {
              // Position month label roughly based on column indices
              const colIndex = Math.floor((index * 52) / 12);
              return (
                <span
                  key={m}
                  className="absolute"
                  style={{ left: `${(colIndex * 13) + 2}px` }}
                >
                  {m}
                </span>
              );
            })}
          </div>

          {/* Grid rows and cols */}
          <div className="flex gap-1.5">
            {columns.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-1.5">
                {week.map((dateStr, dayIdx) => {
                  const score = dateStr
                    ? calculateDailyScore(state.completions, dateStr, activeHabits)
                    : 0;

                  return (
                    <div
                      key={dayIdx}
                      onMouseEnter={(e) => handleCellHover(e, dateStr)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className={`h-2.5 w-2.5 rounded-sm transition-colors duration-150 cursor-pointer ${getCellColorClass(
                        score,
                        dateStr
                      )}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Grid Legend */}
      <div className="flex items-center justify-end gap-1.5 mt-3 text-[10px] text-txt-secondary pr-4 select-none">
        <span>Less</span>
        <div className="h-2.5 w-2.5 rounded-sm bg-gray-100 dark:bg-zinc-800/60" />
        <div className="h-2.5 w-2.5 rounded-sm bg-accent/20" />
        <div className="h-2.5 w-2.5 rounded-sm bg-accent/40" />
        <div className="h-2.5 w-2.5 rounded-sm bg-accent/70" />
        <div className="h-2.5 w-2.5 rounded-sm bg-accent" />
        <span>More</span>
      </div>

      {/* Floating Hover Tooltip */}
      {hoveredDay && (
        <div
          className="absolute z-50 pointer-events-none rounded-lg border border-border-main bg-bg-card p-2 text-[10px] font-medium shadow-premium glassmorphism flex flex-col items-center leading-normal"
          style={{ top: hoveredDay.y - 120, left: hoveredDay.x }}
        >
          <span className="font-bold text-txt-primary">
            {new Date(hoveredDay.dateStr).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric"
            })}
          </span>
          <span className="text-txt-secondary mt-0.5">
            {hoveredDay.completed}/{hoveredDay.total} Habits ({hoveredDay.score}%)
          </span>
        </div>
      )}
    </div>
  );
};
