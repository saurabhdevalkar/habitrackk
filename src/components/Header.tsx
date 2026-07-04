"use client";

import React, { useState, useEffect } from "react";
import { useHabits } from "@/context/HabitContext";
import { Search, Sun, Moon, Plus, Settings, CalendarRange, Undo2, Redo2 } from "lucide-react";
import { DynamicIcon } from "./ui/Icons";

interface HeaderProps {
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  selectedMonth: number;
  setSelectedMonth: (month: number) => void;
  onSearchOpen: () => void;
  onQuickAddOpen: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  selectedYear,
  setSelectedYear,
  selectedMonth,
  setSelectedMonth,
  onSearchOpen,
  onQuickAddOpen,
  activeTab,
  setActiveTab,
  sidebarOpen
}) => {
  const { state, updateSettings, undo, redo, canUndo, canRedo } = useHabits();
  const [timeStr, setTimeStr] = useState("");

  // Clock ticks every second
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Generate list of months and years
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);

  const toggleTheme = () => {
    const nextTheme = state.settings.theme === "light" ? "dark" : "light";
    updateSettings({ theme: nextTheme });
  };

  const todayDisplay = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric"
  });

  return (
    <header
      className={`sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border-main bg-bg-base/80 px-6 backdrop-blur-md transition-all duration-300 ${
        sidebarOpen ? "ml-64" : "ml-16"
      }`}
    >
      {/* Date and Clock Display */}
      <div className="flex items-center gap-4">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wider text-txt-tertiary">
            {todayDisplay}
          </span>
          <span className="text-sm font-bold text-txt-primary">
            {timeStr || "--:--"}
          </span>
        </div>

        {/* Month/Year selectors (Only relevant for calendar/tracker) */}
        {(activeTab === "tracker" || activeTab === "calendar" || activeTab === "dashboard") && (
          <div className="hidden sm:flex items-center gap-2 border-l border-border-main pl-4">
            <CalendarRange size={16} className="text-txt-tertiary" />
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-transparent text-xs font-medium text-txt-secondary hover:text-txt-primary focus:outline-none cursor-pointer"
            >
              {months.map((m, idx) => (
                <option key={m} value={idx + 1} className="bg-bg-card">
                  {m}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent text-xs font-medium text-txt-secondary hover:text-txt-primary focus:outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-bg-card">
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2">
        {/* Search Trigger */}
        <button
          onClick={onSearchOpen}
          className="flex h-9 items-center gap-2 rounded-xl border border-border-main bg-bg-card px-3 text-txt-secondary hover:bg-border-main hover:text-txt-primary transition-all duration-200"
        >
          <Search size={15} />
          <span className="hidden md:inline text-xs font-medium pr-4">Search habits, notes...</span>
          <kbd className="hidden md:inline-flex h-5 select-none items-center gap-0.5 rounded border border-border-main bg-bg-sidebar px-1.5 font-mono text-[9px] font-medium text-txt-tertiary">
            ⌘K
          </kbd>
        </button>

        {/* Undo / Redo controls */}
        <div className="flex items-center border-l border-border-main pl-2 ml-1 mr-1 gap-1">
          <button
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Z)"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-txt-secondary hover:bg-border-main hover:text-txt-primary disabled:opacity-30 disabled:hover:bg-transparent transition-all duration-200"
          >
            <Undo2 size={16} />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Y)"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-txt-secondary hover:bg-border-main hover:text-txt-primary disabled:opacity-30 disabled:hover:bg-transparent transition-all duration-200"
          >
            <Redo2 size={16} />
          </button>
        </div>

        {/* Dark Mode Switch */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border-main bg-bg-card text-txt-secondary hover:bg-border-main hover:text-txt-primary transition-all duration-200"
        >
          {state.settings.theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* Settings button */}
        <button
          onClick={() => setActiveTab("settings")}
          aria-label="Settings"
          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 ${
            activeTab === "settings"
              ? "border-accent bg-accent-light text-accent"
              : "border-border-main bg-bg-card text-txt-secondary hover:bg-border-main hover:text-txt-primary"
          }`}
        >
          <Settings size={16} />
        </button>

        {/* Quick Add Habit */}
        <button
          onClick={onQuickAddOpen}
          className="flex h-9 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-hover shadow-sm transition-all duration-200"
        >
          <Plus size={15} strokeWidth={2.5} />
          <span className="hidden sm:inline">Add Habit</span>
        </button>
      </div>
    </header>
  );
};
