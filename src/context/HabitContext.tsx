"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";

export interface Habit {
  id: string;
  name: string;
  category: string;
  color: string;
  icon: string;
  target: number;
  unit: string;
  createdAt: string;
  archived: boolean;
  pinned: boolean;
  remindersEnabled: boolean;
  order: number;
}

export interface CompletionLog {
  [dateStr: string]: {
    [habitId: string]: {
      value: number;
      completed: boolean;
    };
  };
}

export interface SleepLog {
  [dateStr: string]: {
    hours: number;
    quality: "poor" | "fair" | "good" | "excellent";
    notes?: string;
  };
}

export interface MoodLog {
  [dateStr: string]: {
    score: number; // 1-5
    emoji: string;
    note?: string;
  };
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
  dateStr?: string; // Linked to a date
}

export interface Goal {
  id: string;
  title: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  targetDate: string;
  createdAt: string;
  completed: boolean;
}

export interface AppSettings {
  theme: "light" | "dark";
  accentColor: "green" | "blue" | "purple" | "orange" | "red";
  fontSize: "sm" | "base" | "lg";
  layoutMode: "compact" | "comfortable";
  animationsEnabled: boolean;
}

export interface AppState {
  habits: Habit[];
  completions: CompletionLog;
  sleepLogs: SleepLog;
  moodLogs: MoodLog;
  notes: Note[];
  goals: Goal[];
  settings: AppSettings;
}

interface HabitContextProps {
  state: AppState;
  // Habit Actions
  addHabit: (habit: Omit<Habit, "id" | "createdAt" | "order">) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  duplicateHabit: (id: string) => void;
  archiveHabit: (id: string) => void;
  reorderHabits: (orderedHabits: Habit[]) => void;
  // Completion Actions
  toggleCompletion: (dateStr: string, habitId: string, value?: number) => void;
  // Sleep Actions
  logSleep: (dateStr: string, hours: number, quality: SleepLog[string]["quality"], notes?: string) => void;
  // Mood Actions
  logMood: (dateStr: string, score: number, emoji: string, note?: string) => void;
  // Goal Actions
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "completed">) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  // Note Actions
  addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  // Settings Actions
  updateSettings: (updates: Partial<AppSettings>) => void;
  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  // Reset / Backup
  importBackup: (backup: string) => boolean;
  exportBackup: () => string;
  resetAllData: () => void;
}

const HabitContext = createContext<HabitContextProps | undefined>(undefined);

const LOCAL_STORAGE_KEY = "premium_habit_tracker_state";

const DEFAULT_HABITS: Habit[] = [
  { id: "1", name: "Wake up 5 AM", category: "Routine", color: "#F59E0B", icon: "Sun", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 0 },
  { id: "2", name: "Workout", category: "Health", color: "#EF4444", icon: "Dumbbell", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 1 },
  { id: "3", name: "Reading", category: "Mind", color: "#3B82F6", icon: "BookOpen", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 2 },
  { id: "4", name: "Coding", category: "Work", color: "#10B981", icon: "Code", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 3 },
  { id: "5", name: "Meditation", category: "Mind", color: "#8B5CF6", icon: "Brain", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 4 },
  { id: "6", name: "Journal", category: "Routine", color: "#F472B6", icon: "PenTool", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 5 },
  { id: "7", name: "Drink Water", category: "Health", color: "#06B6D4", icon: "Droplet", target: 8, unit: "cups", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 6 },
  { id: "8", name: "Stretch", category: "Health", color: "#EC4899", icon: "Activity", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 7 },
  { id: "9", name: "Sleep Before 10 PM", category: "Routine", color: "#6366F1", icon: "Moon", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 8 },
  { id: "10", name: "No Social Media", category: "Routine", color: "#EF4444", icon: "ShieldAlert", target: 1, unit: "", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 9 },
  { id: "11", name: "Deep Work", category: "Work", color: "#6B7280", icon: "Briefcase", target: 4, unit: "hours", createdAt: new Date().toISOString(), archived: false, pinned: false, remindersEnabled: false, order: 10 }
];

const DEFAULT_GOALS: Goal[] = [
  { id: "g1", title: "Read 12 books this year", targetValue: 12, currentValue: 3, unit: "books", targetDate: "2026-12-31", createdAt: new Date().toISOString(), completed: false },
  { id: "g2", title: "Complete 100 workouts", targetValue: 100, currentValue: 42, unit: "sessions", targetDate: "2026-10-31", createdAt: new Date().toISOString(), completed: false }
];

const DEFAULT_NOTES: Note[] = [
  {
    id: "n1",
    title: "💡 Daily Philosophy & Focus",
    content: "# Daily Journal\n\nMaintain clarity of mind. Focus on building consistency rather than intensity. \n\n## Core Targets Today:\n- [ ] Deep work session for 4 hours\n- [ ] Drink 8 cups of water\n- [ ] Sleep before 10 PM",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: true
  },
  {
    id: "n2",
    title: "⚡ Keyboard Shortcuts Cheat Sheet",
    content: "## Quick Shortcuts:\n- `⌘ + K` or `Ctrl + K`: Open instant search menu\n- `Z`: Undo previous action\n- `Y`: Redo action\n- `A`: Add a new habit\n- `S`: Go to settings view",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: false
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  accentColor: "green",
  fontSize: "base",
  layoutMode: "comfortable",
  animationsEnabled: true
};

// Generates logs for the past 30 days to make the UI populated with realistic-looking achievements
function generateMockHistory(): { completions: CompletionLog; sleepLogs: SleepLog; moodLogs: MoodLog } {
  const completions: CompletionLog = {};
  const sleepLogs: SleepLog = {};
  const moodLogs: MoodLog = {};

  const moods = [
    { score: 3, emoji: "😐", note: "Standard day, did some work" },
    { score: 4, emoji: "🙂", note: "Felt quite productive today" },
    { score: 5, emoji: "🤩", note: "Amazing day! Reached all goals" },
    { score: 4, emoji: "😊", note: "Peaceful evening reading" },
    { score: 2, emoji: "🥱", note: "A bit tired, struggled to focus" }
  ];

  const qualities: SleepLog[string]["quality"][] = ["poor", "fair", "good", "excellent"];

  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];

    // Mood Log
    if (Math.random() > 0.15) {
      const mood = moods[Math.floor(Math.random() * moods.length)];
      moodLogs[dateStr] = {
        score: mood.score,
        emoji: mood.emoji,
        note: Math.random() > 0.4 ? mood.note : undefined
      };
    }

    // Sleep Log
    if (Math.random() > 0.1) {
      sleepLogs[dateStr] = {
        hours: parseFloat((6 + Math.random() * 3.5).toFixed(1)),
        quality: qualities[Math.floor(Math.random() * qualities.length)],
        notes: Math.random() > 0.7 ? "Felt restful" : undefined
      };
    }

    // Completions
    completions[dateStr] = {};
    DEFAULT_HABITS.forEach((habit) => {
      // 70% success rate on average
      const isSuccessful = Math.random() < 0.75;
      if (isSuccessful) {
        if (habit.target === 1) {
          completions[dateStr][habit.id] = { value: 1, completed: true };
        } else {
          // Numeric target habit
          const achievedVal = Math.floor(habit.target * (0.6 + Math.random() * 0.5));
          completions[dateStr][habit.id] = {
            value: achievedVal,
            completed: achievedVal >= habit.target
          };
        }
      } else {
        if (habit.target > 1) {
          const partialVal = Math.floor(habit.target * 0.3);
          completions[dateStr][habit.id] = { value: partialVal, completed: false };
        } else {
          completions[dateStr][habit.id] = { value: 0, completed: false };
        }
      }
    });
  }

  return { completions, sleepLogs, moodLogs };
}

export const HabitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState | null>(null);
  
  // History stacks for undo/redo
  const historyRef = useRef<AppState[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const isUndoRedoAction = useRef<boolean>(false);

  // Initialize State
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setState(parsed);
          historyRef.current = [parsed];
          historyIndexRef.current = 0;
        } catch (e) {
          console.error("Failed to load local storage, starting fresh.", e);
          initializeFreshState();
        }
      } else {
        initializeFreshState();
      }
    }
  }, []);

  // Initialize fresh mock state
  const initializeFreshState = () => {
    const { completions, sleepLogs, moodLogs } = generateMockHistory();
    const freshState: AppState = {
      habits: DEFAULT_HABITS,
      completions,
      sleepLogs,
      moodLogs,
      notes: DEFAULT_NOTES,
      goals: DEFAULT_GOALS,
      settings: DEFAULT_SETTINGS
    };
    setState(freshState);
    historyRef.current = [freshState];
    historyIndexRef.current = 0;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(freshState));
  };

  // Sync state modifications & track history
  const updateStateAndHistory = (nextState: AppState) => {
    setState(nextState);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextState));

    if (!isUndoRedoAction.current) {
      // Discard redo history if we make a new action
      const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
      newHistory.push(nextState);
      
      // Limit history length to 50 items
      if (newHistory.length > 50) {
        newHistory.shift();
      }
      
      historyRef.current = newHistory;
      historyIndexRef.current = newHistory.length - 1;
    }
    isUndoRedoAction.current = false;
  };

  // Setup visual classes on theme/accent change
  useEffect(() => {
    if (!state) return;
    const root = document.documentElement;
    
    // Theme
    if (state.settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // Accent
    root.setAttribute("data-accent", state.settings.accentColor);

    // Font Size
    root.style.fontSize = state.settings.fontSize === "sm" ? "14px" : state.settings.fontSize === "lg" ? "18px" : "16px";
  }, [state?.settings?.theme, state?.settings?.accentColor, state?.settings?.fontSize]);

  // Check Confetti celebration for today 100% completion
  const checkConfettiCelebration = (nextCompletions: CompletionLog, targetDate: string, habitsList: Habit[]) => {
    const activeHabits = habitsList.filter(h => !h.archived);
    if (activeHabits.length === 0) return;

    const dayCompletions = nextCompletions[targetDate] || {};
    let completedCount = 0;
    activeHabits.forEach((habit) => {
      if (dayCompletions[habit.id]?.completed) {
        completedCount++;
      }
    });

    if (completedCount === activeHabits.length) {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EF4444"]
      });
    }
  };

  // Undo/Redo Hook actions
  const undo = () => {
    if (historyIndexRef.current > 0) {
      isUndoRedoAction.current = true;
      historyIndexRef.current--;
      const prevState = historyRef.current[historyIndexRef.current];
      setState(prevState);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(prevState));
    }
  };

  const redo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      isUndoRedoAction.current = true;
      historyIndexRef.current++;
      const nextState = historyRef.current[historyIndexRef.current];
      setState(nextState);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextState));
    }
  };

  // Habit Operations
  const addHabit = (newHabit: Omit<Habit, "id" | "createdAt" | "order">) => {
    if (!state) return;
    const habit: Habit = {
      ...newHabit,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      order: state.habits.length
    };
    const nextState = {
      ...state,
      habits: [...state.habits, habit]
    };
    updateStateAndHistory(nextState);
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    if (!state) return;
    const nextState = {
      ...state,
      habits: state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h))
    };
    updateStateAndHistory(nextState);
  };

  const deleteHabit = (id: string) => {
    if (!state) return;
    const nextState = {
      ...state,
      habits: state.habits.filter((h) => h.id !== id)
    };
    updateStateAndHistory(nextState);
  };

  const duplicateHabit = (id: string) => {
    if (!state) return;
    const source = state.habits.find((h) => h.id === id);
    if (!source) return;
    
    const habitCopy: Habit = {
      ...source,
      id: crypto.randomUUID(),
      name: `${source.name} (Copy)`,
      createdAt: new Date().toISOString(),
      order: state.habits.length
    };

    const nextState = {
      ...state,
      habits: [...state.habits, habitCopy]
    };
    updateStateAndHistory(nextState);
  };

  const archiveHabit = (id: string) => {
    if (!state) return;
    updateHabit(id, { archived: true });
  };

  const reorderHabits = (orderedHabits: Habit[]) => {
    if (!state) return;
    const updated = orderedHabits.map((h, i) => ({ ...h, order: i }));
    // Merge archived habits which weren't in the ordering view back in
    const archived = state.habits.filter((h) => h.archived);
    const nextState = {
      ...state,
      habits: [...updated, ...archived]
    };
    updateStateAndHistory(nextState);
  };

  // Completion Log Toggle
  const toggleCompletion = (dateStr: string, habitId: string, customVal?: number) => {
    if (!state) return;
    const habit = state.habits.find((h) => h.id === habitId);
    if (!habit) return;

    const currentCompletions = { ...state.completions };
    if (!currentCompletions[dateStr]) {
      currentCompletions[dateStr] = {};
    }

    const currentLog = currentCompletions[dateStr][habitId];
    
    let nextVal = 0;
    let nextCompleted = false;

    if (customVal !== undefined) {
      nextVal = customVal;
      nextCompleted = customVal >= habit.target;
    } else {
      // Toggle logic
      if (habit.target === 1) {
        nextVal = currentLog?.completed ? 0 : 1;
        nextCompleted = nextVal === 1;
      } else {
        // Numeric toggle: toggles between 0 and full target
        nextVal = currentLog?.completed ? 0 : habit.target;
        nextCompleted = nextVal >= habit.target;
      }
    }

    currentCompletions[dateStr][habitId] = {
      value: nextVal,
      completed: nextCompleted
    };

    const nextState = {
      ...state,
      completions: currentCompletions
    };

    // If fully completed today, play confetti!
    const todayStr = new Date().toISOString().split("T")[0];
    if (dateStr === todayStr && nextCompleted) {
      checkConfettiCelebration(currentCompletions, dateStr, state.habits);
    }

    updateStateAndHistory(nextState);
  };

  // Sleep Trackers
  const logSleep = (dateStr: string, hours: number, quality: SleepLog[string]["quality"], notes?: string) => {
    if (!state) return;
    const currentSleep = { ...state.sleepLogs };
    currentSleep[dateStr] = { hours, quality, notes };
    const nextState = {
      ...state,
      sleepLogs: currentSleep
    };
    updateStateAndHistory(nextState);
  };

  // Mood Loggers
  const logMood = (dateStr: string, score: number, emoji: string, note?: string) => {
    if (!state) return;
    const currentMood = { ...state.moodLogs };
    currentMood[dateStr] = { score, emoji, note };
    const nextState = {
      ...state,
      moodLogs: currentMood
    };
    updateStateAndHistory(nextState);
  };

  // Goal Trackers
  const addGoal = (newGoal: Omit<Goal, "id" | "createdAt" | "completed">) => {
    if (!state) return;
    const goal: Goal = {
      ...newGoal,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      completed: newGoal.currentValue >= newGoal.targetValue
    };
    const nextState = {
      ...state,
      goals: [...state.goals, goal]
    };
    updateStateAndHistory(nextState);
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    if (!state) return;
    const nextState = {
      ...state,
      goals: state.goals.map((g) => {
        if (g.id !== id) return g;
        const merged = { ...g, ...updates };
        merged.completed = merged.currentValue >= merged.targetValue;
        return merged;
      })
    };
    updateStateAndHistory(nextState);
  };

  const deleteGoal = (id: string) => {
    if (!state) return;
    const nextState = {
      ...state,
      goals: state.goals.filter((g) => g.id !== id)
    };
    updateStateAndHistory(nextState);
  };

  // Notes Trackers
  const addNote = (newNote: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    if (!state) return;
    const note: Note = {
      ...newNote,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const nextState = {
      ...state,
      notes: [note, ...state.notes]
    };
    updateStateAndHistory(nextState);
  };

  const updateNote = (id: string, updates: Partial<Note>) => {
    if (!state) return;
    const nextState = {
      ...state,
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      )
    };
    updateStateAndHistory(nextState);
  };

  const deleteNote = (id: string) => {
    if (!state) return;
    const nextState = {
      ...state,
      notes: state.notes.filter((n) => n.id !== id)
    };
    updateStateAndHistory(nextState);
  };

  // Settings Trackers
  const updateSettings = (updates: Partial<AppSettings>) => {
    if (!state) return;
    const nextState = {
      ...state,
      settings: { ...state.settings, ...updates }
    };
    updateStateAndHistory(nextState);
  };

  // Backup & Import
  const exportBackup = (): string => {
    return state ? JSON.stringify(state, null, 2) : "";
  };

  const importBackup = (backupStr: string): boolean => {
    try {
      const parsed = JSON.parse(backupStr);
      // Basic sanity shape check
      if (
        parsed.habits &&
        Array.isArray(parsed.habits) &&
        parsed.completions &&
        parsed.settings
      ) {
        updateStateAndHistory(parsed);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const resetAllData = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      initializeFreshState();
    }
  };

  if (!state) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-800 border-t-transparent" />
          <p className="text-sm font-medium text-gray-500 dark:text-zinc-400">Loading your space...</p>
        </div>
      </div>
    );
  }

  return (
    <HabitContext.Provider
      value={{
        state,
        addHabit,
        updateHabit,
        deleteHabit,
        duplicateHabit,
        archiveHabit,
        reorderHabits,
        toggleCompletion,
        logSleep,
        logMood,
        addGoal,
        updateGoal,
        deleteGoal,
        addNote,
        updateNote,
        deleteNote,
        updateSettings,
        undo,
        redo,
        canUndo: historyIndexRef.current > 0,
        canRedo: historyIndexRef.current < historyRef.current.length - 1,
        importBackup,
        exportBackup,
        resetAllData
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => {
  const context = useContext(HabitContext);
  if (context === undefined) {
    throw new Error("useHabits must be used within a HabitProvider");
  }
  return context;
};
