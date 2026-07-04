"use client";

import React from "react";
import { useHabits } from "@/context/HabitContext";
import { DynamicIcon } from "./ui/Icons";
import { ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isOpen,
  setIsOpen
}) => {
  const { state } = useHabits();

  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: "Layout" },
    { id: "tracker", label: "Habit Tracker", icon: "Grid" },
    { id: "calendar", label: "Calendar", icon: "Calendar" },
    { id: "analytics", label: "Analytics", icon: "TrendingUp" },
    { id: "sleep", label: "Sleep Tracker", icon: "Moon" },
    { id: "mood", label: "Mood Tracker", icon: "Smile" },
    { id: "goals", label: "Goals", icon: "Target" },
    { id: "notes", label: "Daily Notes", icon: "FileText" },
    { id: "settings", label: "Settings", icon: "Settings" }
  ];

  // Count incomplete habits for today to show a notification badge
  const getTodayIncompleteCount = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayCompletions = state.completions[todayStr] || {};
    const activeHabits = state.habits.filter((h) => !h.archived);
    let incomplete = 0;
    activeHabits.forEach((h) => {
      if (!todayCompletions[h.id]?.completed) {
        incomplete++;
      }
    });
    return incomplete;
  };

  const incompleteCount = getTodayIncompleteCount();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-border-main bg-bg-sidebar transition-all duration-300 ${
        isOpen ? "w-64" : "w-16"
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border-main">
        {isOpen ? (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white shadow-sm transition-colors duration-200">
              <CheckCircle2 size={18} strokeWidth={2.5} />
            </div>
            <span className="font-semibold text-txt-primary tracking-tight">Antigravity</span>
          </div>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white shadow-sm mx-auto transition-colors duration-200">
            <CheckCircle2 size={18} strokeWidth={2.5} />
          </div>
        )}

        {/* Collapse Button */}
        {isOpen && (
          <button
            onClick={() => setIsOpen(false)}
            className="hidden md:flex h-6 w-6 items-center justify-center rounded-md border border-border-main bg-bg-card text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary shadow-sm"
          >
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navigationItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-accent-light text-accent"
                  : "text-txt-secondary hover:bg-border-main hover:text-txt-primary"
              }`}
            >
              <div className="flex items-center gap-3">
                <DynamicIcon
                  name={item.icon}
                  className={`transition-transform duration-200 ${
                    isActive ? "scale-105" : ""
                  }`}
                  size={18}
                />
                {isOpen && <span className="truncate">{item.label}</span>}
              </div>

              {/* Badges */}
              {isOpen && item.id === "tracker" && incompleteCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40 px-1 text-[11px] font-bold text-red-600 dark:text-red-400">
                  {incompleteCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer expand trigger if closed */}
      {!isOpen && (
        <div className="p-3 border-t border-border-main flex justify-center">
          <button
            onClick={() => setIsOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border-main bg-bg-card text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary shadow-sm"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </aside>
  );
};
