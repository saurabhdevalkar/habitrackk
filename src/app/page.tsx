"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { RightPanel } from "@/components/RightPanel";
import { Dashboard } from "@/components/Dashboard";
import { MainTracker } from "@/components/MainTracker";
import { CalendarView } from "@/components/CalendarView";
import { SleepTracker } from "@/components/SleepTracker";
import { MoodTracker } from "@/components/MoodTracker";
import { GoalsTracker } from "@/components/GoalsTracker";
import { NotesTracker } from "@/components/NotesTracker";
import { AnalyticsView } from "@/components/AnalyticsView";
import { SettingsView } from "@/components/SettingsView";

import { useHabits } from "@/context/HabitContext";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { DynamicIcon, AVAILABLE_ICONS } from "@/components/ui/Icons";
import { Search, Plus, Calendar, FileText, ChevronRight, X } from "lucide-react";

export default function WorkspacePage() {
  const { state, addHabit, toggleCompletion } = useHabits();

  // Navigation state
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Month navigation states (shared between calendar & tracker)
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);

  // Modals state
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  // Spotlight search text
  const [searchQuery, setSearchQuery] = useState("");

  // Quick Add Habit form states
  const [habitName, setHabitName] = useState("");
  const [habitCategory, setHabitCategory] = useState("Health");
  const [habitColor, setHabitColor] = useState("#10B981");
  const [habitIcon, setHabitIcon] = useState("Activity");
  const [habitTarget, setHabitTarget] = useState(1);
  const [habitUnit, setHabitUnit] = useState("");

  // Setup keyboard shortcuts hook
  useKeyboardShortcuts({
    onSearchToggle: () => setSearchOpen((prev) => !prev),
    onNavigate: (tab) => setActiveTab(tab),
    onQuickAdd: () => setQuickAddOpen(true)
  });

  // Register service worker for offline / PWA support
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").then(
          (reg) => console.log("Service Worker registered successfully:", reg.scope),
          (err) => console.log("Service Worker registration failed:", err)
        );
      });
    }
  }, []);

  // Spotlight search filters
  const getSearchResults = () => {
    if (!searchQuery) return { habits: [], notes: [] };
    const query = searchQuery.toLowerCase();
    
    const matchedHabits = state.habits.filter(
      (h) => !h.archived && (h.name.toLowerCase().includes(query) || h.category.toLowerCase().includes(query))
    );

    const matchedNotes = state.notes.filter(
      (n) => n.title.toLowerCase().includes(query) || n.content.toLowerCase().includes(query)
    );

    return { habits: matchedHabits, notes: matchedNotes };
  };

  const { habits: searchHabits, notes: searchNotes } = getSearchResults();

  // Handle Quick Add Submit
  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName) return;
    addHabit({
      name: habitName,
      category: habitCategory,
      color: habitColor,
      icon: habitIcon,
      target: habitTarget,
      unit: habitTarget > 1 ? habitUnit : "",
      archived: false,
      pinned: false,
      remindersEnabled: false
    });
    // Reset Form
    setHabitName("");
    setHabitCategory("Health");
    setHabitColor("#10B981");
    setHabitIcon("Activity");
    setHabitTarget(1);
    setHabitUnit("");
    setQuickAddOpen(false);
  };

  // Render active tab view
  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard setActiveTab={setActiveTab} />;
      case "tracker":
        return (
          <MainTracker
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onQuickAddOpen={() => setQuickAddOpen(true)}
          />
        );
      case "calendar":
        return (
          <CalendarView
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            selectedMonth={selectedMonth}
            setSelectedMonth={setSelectedMonth}
          />
        );
      case "sleep":
        return <SleepTracker />;
      case "mood":
        return <MoodTracker />;
      case "goals":
        return <GoalsTracker />;
      case "notes":
        return <NotesTracker />;
      case "analytics":
        return <AnalyticsView />;
      case "settings":
        return <SettingsView />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-bg-base text-txt-primary flex flex-col font-sans transition-colors duration-300">
      
      {/* Sidebar Nav */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Header */}
      <Header
        selectedYear={selectedYear}
        setSelectedYear={setSelectedYear}
        selectedMonth={selectedMonth}
        setSelectedMonth={setSelectedMonth}
        onSearchOpen={() => setSearchOpen(true)}
        onQuickAddOpen={() => setQuickAddOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
      />

      {/* Main Workspace Frame */}
      <div
        className={`flex-1 flex overflow-hidden transition-all duration-300 ${
          sidebarOpen ? "pl-64" : "pl-16"
        }`}
      >
        {/* Active Content view */}
        <main className="flex-grow flex flex-col overflow-hidden bg-bg-base">
          {renderActiveView()}
        </main>

        {/* Right side helper Panel (Only visible on dashboard and spreadsheet) */}
        {(activeTab === "dashboard" || activeTab === "tracker" || activeTab === "calendar") && (
          <RightPanel />
        )}
      </div>

      {/* Spotlight Spotlight Search Modal Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 backdrop-blur-sm p-4 pt-[12vh]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-border-main bg-bg-card shadow-premium glassmorphism flex flex-col overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 p-4 border-b border-border-main">
              <Search className="text-txt-tertiary" size={18} />
              <input
                type="text"
                autoFocus
                placeholder="Search anything (habits, notes)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-grow bg-transparent text-sm text-txt-primary focus:outline-none placeholder-txt-tertiary"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="text-[10px] font-bold text-txt-tertiary border border-border-main px-1.5 py-0.5 rounded-md hover:bg-bg-sidebar"
              >
                ESC
              </button>
            </div>

            {/* Search Results list */}
            <div className="overflow-y-auto max-h-[350px] p-2 space-y-3">
              {searchQuery ? (
                <>
                  {/* Habits results */}
                  {searchHabits.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-txt-tertiary uppercase tracking-wider px-3 py-1">
                        Habits
                      </span>
                      {searchHabits.map((h) => (
                        <div
                          key={h.id}
                          onClick={() => {
                            setActiveTab("tracker");
                            setSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-bg-sidebar cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className="h-6 w-6 rounded flex items-center justify-center text-xs"
                              style={{ backgroundColor: `${h.color}15`, color: h.color }}
                            >
                              <DynamicIcon name={h.icon} size={13} />
                            </div>
                            <span className="text-xs font-bold text-txt-primary">{h.name}</span>
                          </div>
                          <ChevronRight size={13} className="text-txt-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Notes results */}
                  {searchNotes.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-txt-tertiary uppercase tracking-wider px-3 py-1">
                        Notes & Journal
                      </span>
                      {searchNotes.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => {
                            setActiveTab("notes");
                            setSearchOpen(false);
                          }}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-bg-sidebar cursor-pointer group"
                        >
                          <div className="flex items-center gap-2">
                            <FileText size={14} className="text-txt-secondary" />
                            <span className="text-xs font-bold text-txt-primary truncate max-w-[360px]">
                              {n.title}
                            </span>
                          </div>
                          <ChevronRight size={13} className="text-txt-tertiary opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                    </div>
                  )}

                  {searchHabits.length === 0 && searchNotes.length === 0 && (
                    <p className="text-center text-txt-tertiary text-xs py-8">
                      No results matching "{searchQuery}"
                    </p>
                  )}
                </>
              ) : (
                <div className="p-6 text-center text-txt-tertiary text-xs flex flex-col gap-2">
                  <p className="font-semibold">Spotlight Search Menu</p>
                  <p>Type keywords to search habits, notes, and log contents instantly.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Add Habit Modal */}
      {quickAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border-main bg-bg-card p-6 shadow-premium flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center">
              <h3 className="text-md font-bold text-txt-primary">Create New Habit</h3>
              <button
                onClick={() => setQuickAddOpen(false)}
                className="p-1 rounded-md text-txt-tertiary hover:text-txt-secondary hover:bg-bg-sidebar"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleQuickAddSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                  Habit Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 20 mins, Workout 1hr"
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                  className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Category
                  </label>
                  <select
                    value={habitCategory}
                    onChange={(e) => setHabitCategory(e.target.value)}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  >
                    <option value="Health">Health</option>
                    <option value="Mind">Mind</option>
                    <option value="Work">Work</option>
                    <option value="Routine">Routine</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={habitColor}
                      onChange={(e) => setHabitColor(e.target.value)}
                      className="h-8 w-8 cursor-pointer rounded border border-border-main p-0"
                    />
                    <span className="text-xs font-mono text-txt-secondary">{habitColor}</span>
                  </div>
                </div>
              </div>

              {/* Icon grid lookup */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                  Select Icon
                </label>
                <div className="grid grid-cols-6 gap-2 border border-border-main rounded-xl p-3 bg-bg-sidebar max-h-32 overflow-y-auto">
                  {AVAILABLE_ICONS.map((iconName) => {
                    const isSelected = habitIcon === iconName;
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setHabitIcon(iconName)}
                        className={`h-9 w-9 flex items-center justify-center rounded-lg border text-txt-secondary hover:text-txt-primary hover:border-txt-secondary transition-all ${
                          isSelected
                            ? "border-accent bg-accent-light text-accent"
                            : "border-transparent"
                        }`}
                      >
                        <DynamicIcon name={iconName} size={16} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Targets */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Daily Target
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={habitTarget}
                    onChange={(e) => setHabitTarget(Math.max(1, parseInt(e.target.value) || 1))}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Measurement Unit
                  </label>
                  <input
                    type="text"
                    disabled={habitTarget === 1}
                    placeholder={habitTarget === 1 ? "N/A (checkbox)" : "e.g. cups, pages, mins"}
                    value={habitTarget === 1 ? "" : habitUnit}
                    onChange={(e) => setHabitUnit(e.target.value)}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border-main pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="rounded-lg border border-border-main px-4 py-2 text-xs font-semibold text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Add Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
