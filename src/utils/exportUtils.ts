import { AppState } from "@/context/HabitContext";

// Downloads a file in browser
const downloadFile = (content: string, fileName: string, contentType: string) => {
  const a = document.createElement("a");
  const file = new Blob([content], { type: contentType });
  a.href = URL.createObjectURL(file);
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(a.href);
};

// Exports app state to JSON backup
export const exportBackupJSON = (state: AppState) => {
  const jsonString = JSON.stringify(state, null, 2);
  const dateStr = new Date().toISOString().split("T")[0];
  downloadFile(jsonString, `habit-tracker-backup-${dateStr}.json`, "application/json");
};

// Exports habit completion logs to CSV
export const exportToCSV = (state: AppState) => {
  const activeHabits = state.habits.filter((h) => !h.archived);
  
  // Header: Date, Habit 1, Habit 2, ...
  let csvContent = "Date," + activeHabits.map((h) => `"${h.name} (${h.category})"`).join(",") + "\n";

  // Get sorted list of dates in completions
  const completionDates = Object.keys(state.completions).sort((a, b) => b.localeCompare(a));

  if (completionDates.length === 0) {
    // Add today at least
    const todayStr = new Date().toISOString().split("T")[0];
    completionDates.push(todayStr);
  }

  completionDates.forEach((dateStr) => {
    const rowCells = [dateStr];
    activeHabits.forEach((habit) => {
      const completion = state.completions[dateStr]?.[habit.id];
      if (completion) {
        rowCells.push(completion.completed ? "Completed" : `Partial (${completion.value}/${habit.target})`);
      } else {
        rowCells.push("No Log");
      }
    });
    csvContent += rowCells.join(",") + "\n";
  });

  const dateStr = new Date().toISOString().split("T")[0];
  downloadFile(csvContent, `habit-tracker-data-${dateStr}.csv`, "text/csv;charset=utf-8;");
};

// Prints current page as PDF using window.print()
export const printToPDF = () => {
  if (typeof window !== "undefined") {
    window.print();
  }
};
