import { CompletionLog } from "@/context/HabitContext";

// Returns date string in YYYY-MM-DD format
export const getDateString = (date: Date): string => {
  const offset = date.getTimezoneOffset();
  const adjustedDate = new Date(date.getTime() - offset * 60 * 1000);
  return adjustedDate.toISOString().split("T")[0];
};

// Returns display string, e.g. "Saturday, Jul 4"
export const formatDisplayDate = (dateStr: string): string => {
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric"
  });
};

// Returns display month/year, e.g., "July 2026"
export const formatMonthYear = (year: number, month: number): string => {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

// Returns array of last N dates
export const getRecentDates = (numDays: number): string[] => {
  const dates: string[] = [];
  for (let i = numDays - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(getDateString(d));
  }
  return dates;
};

// Returns all dates in a specific month
export const getMonthDates = (year: number, month: number): string[] => {
  const dates: string[] = [];
  const date = new Date(year, month - 1, 1);
  while (date.getMonth() === month - 1) {
    dates.push(getDateString(new Date(date)));
    date.setDate(date.getDate() + 1);
  }
  return dates;
};

// Returns all dates in the calendar grid for a month (including leading/trailing padding days)
export const getCalendarMonthGrid = (year: number, month: number): Date[] => {
  const grid: Date[] = [];
  const firstDayOfMonth = new Date(year, month - 1, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday, 6 is Saturday

  // Padding days from previous month
  const prevMonthEnd = new Date(year, month - 1, 0);
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    grid.push(new Date(year, month - 2, prevMonthEnd.getDate() - i));
  }

  // Current month days
  const currentMonthDays = new Date(year, month, 0).getDate();
  for (let i = 1; i <= currentMonthDays; i++) {
    grid.push(new Date(year, month - 1, i));
  }

  // Padding days from next month to fill grid (usually 42 cells)
  const remainingCells = 42 - grid.length;
  for (let i = 1; i <= remainingCells; i++) {
    grid.push(new Date(year, month, i));
  }

  return grid;
};

// Returns dates in a given year
export const getYearDates = (year: number): string[] => {
  const dates: string[] = [];
  const date = new Date(year, 0, 1);
  while (date.getFullYear() === year) {
    dates.push(getDateString(new Date(date)));
    date.setDate(date.getDate() + 1);
  }
  return dates;
};

// Returns streak calculations: { currentStreak, longestStreak }
export const calculateHabitStreaks = (
  completions: CompletionLog,
  habitId: string,
  createdAtStr: string
): { currentStreak: number; longestStreak: number } => {
  const createdDate = new Date(createdAtStr.split("T")[0]);
  const today = new Date();
  
  let currentStreak = 0;
  let longestStreak = 0;
  let runningStreak = 0;

  // Let's sweep from createdDate to today
  const dateCursor = new Date(createdDate);
  const endLimit = new Date(today);
  endLimit.setDate(endLimit.getDate() + 1); // include today

  // Pre-generate list of dates to analyze sequentially
  const datesToCheck: string[] = [];
  while (dateCursor < endLimit) {
    datesToCheck.push(getDateString(new Date(dateCursor)));
    dateCursor.setDate(dateCursor.getDate() + 1);
  }

  datesToCheck.forEach((dateStr) => {
    const isCompleted = completions[dateStr]?.[habitId]?.completed || false;
    
    if (isCompleted) {
      runningStreak++;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    } else {
      // Habit missed. If date is today, we don't break current streak yet since the user has all day
      const isToday = dateStr === getDateString(new Date());
      if (!isToday) {
        runningStreak = 0;
      }
    }
  });

  // Calculate current streak working backwards from today or yesterday
  let checkDate = new Date();
  let todayCompleted = completions[getDateString(checkDate)]?.[habitId]?.completed || false;
  
  if (todayCompleted) {
    currentStreak = 1;
    checkDate.setDate(checkDate.getDate() - 1);
    while (completions[getDateString(checkDate)]?.[habitId]?.completed) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }
  } else {
    // Check if completed yesterday
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterdayCompleted = completions[getDateString(checkDate)]?.[habitId]?.completed || false;
    if (yesterdayCompleted) {
      currentStreak = 1;
      checkDate.setDate(checkDate.getDate() - 1);
      while (completions[getDateString(checkDate)]?.[habitId]?.completed) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    } else {
      currentStreak = 0;
    }
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) };
};

// Calculates overall daily score for a date (percentage of completed habits out of active habits)
export const calculateDailyScore = (
  completions: CompletionLog,
  dateStr: string,
  activeHabitsList: { id: string; target: number }[]
): number => {
  if (activeHabitsList.length === 0) return 0;

  const dayCompletions = completions[dateStr] || {};
  let completedCount = 0;
  
  activeHabitsList.forEach((habit) => {
    if (dayCompletions[habit.id]?.completed) {
      completedCount++;
    }
  });

  return Math.round((completedCount / activeHabitsList.length) * 100);
};
