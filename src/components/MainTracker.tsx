"use client";

import React, { useState, useRef, useEffect } from "react";
import { useHabits, Habit } from "@/context/HabitContext";
import { getMonthDates, getDateString } from "@/utils/dateUtils";
import { DynamicIcon, AVAILABLE_ICONS } from "./ui/Icons";
import { Plus, GripVertical, Trash2, Copy, Archive, Edit2, X, AlertCircle } from "lucide-react";

interface MainTrackerProps {
  selectedYear: number;
  selectedMonth: number;
  onQuickAddOpen: () => void;
}

export const MainTracker: React.FC<MainTrackerProps> = ({
  selectedYear,
  selectedMonth,
  onQuickAddOpen
}) => {
  const {
    state,
    updateHabit,
    deleteHabit,
    duplicateHabit,
    archiveHabit,
    reorderHabits,
    toggleCompletion
  } = useHabits();

  const activeHabits = state.habits
    .filter((h) => !h.archived)
    .sort((a, b) => a.order - b.order);

  // Month Dates
  const dateStrings = getMonthDates(selectedYear, selectedMonth);

  // States
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    habitId: string;
  } | null>(null);

  // Keyboard navigation coordinates
  const [focusedCell, setFocusedCell] = useState<{ row: number; col: number } | null>(null);

  // Drag and Drop row tracking
  const dragOverRow = useRef<number | null>(null);
  const dragStartRow = useRef<number | null>(null);

  // Close context menu on click elsewhere
  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  // Handle Keyboard Arrows Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!focusedCell) return;
      
      // Ignore if typing in text box
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      const { row, col } = focusedCell;

      if (e.key === "ArrowUp" && row > 0) {
        e.preventDefault();
        setFocusedCell({ row: row - 1, col });
      } else if (e.key === "ArrowDown" && row < activeHabits.length - 1) {
        e.preventDefault();
        setFocusedCell({ row: row + 1, col });
      } else if (e.key === "ArrowLeft" && col > 0) {
        e.preventDefault();
        setFocusedCell({ row, col: col - 1 });
      } else if (e.key === "ArrowRight" && col < dateStrings.length - 1) {
        e.preventDefault();
        setFocusedCell({ row, col: col + 1 });
      } else if (e.key === " ") {
        // Spacebar to toggle
        e.preventDefault();
        const targetHabit = activeHabits[row];
        const targetDate = dateStrings[col];
        if (targetHabit && targetDate) {
          toggleCompletion(targetDate, targetHabit.id);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusedCell, activeHabits, dateStrings, toggleCompletion]);

  // Context Menu Trigger
  const handleContextMenu = (e: React.MouseEvent, habitId: string) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      habitId
    });
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    dragStartRow.current = index;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnter = (index: number) => {
    dragOverRow.current = index;
  };

  const handleDragEnd = () => {
    if (dragStartRow.current !== null && dragOverRow.current !== null && dragStartRow.current !== dragOverRow.current) {
      const items = [...activeHabits];
      const draggedItem = items[dragStartRow.current];
      items.splice(dragStartRow.current, 1);
      items.splice(dragOverRow.current, 0, draggedItem);
      reorderHabits(items);
    }
    dragStartRow.current = null;
    dragOverRow.current = null;
  };

  // Save changes to habit
  const saveHabitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingHabit) {
      updateHabit(editingHabit.id, editingHabit);
      setEditingHabit(null);
    }
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      {/* View Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-black text-txt-primary">Habit Spreadsheet</h2>
          <p className="text-xs text-txt-secondary mt-1">
            Spreadsheet-style tracking. Drag rows to reorder. Use Arrow keys to navigate, Space to toggle. Right-click to edit.
          </p>
        </div>
      </div>

      {/* Spreadsheet container */}
      <div className="rounded-2xl border border-border-main bg-bg-card shadow-premium overflow-hidden flex flex-col max-w-full">
        <div className="overflow-x-auto max-w-full relative">
          <table className="w-full border-collapse text-left table-fixed">
            {/* Header Row */}
            <thead>
              <tr className="border-b border-border-main bg-bg-sidebar">
                {/* Sticky columns */}
                <th className="sticky left-0 z-10 w-64 bg-bg-sidebar border-r border-border-main p-3 text-xs font-bold uppercase tracking-wider text-txt-tertiary">
                  Habit Description
                </th>
                {/* Scrollable Day columns */}
                {dateStrings.map((dateStr, idx) => {
                  const dayNum = dateStr.split("-")[2];
                  const dayName = new Date(dateStr).toLocaleDateString("en-US", { weekday: "narrow" });
                  const isToday = dateStr === getDateString(new Date());

                  return (
                    <th
                      key={dateStr}
                      className={`w-12 text-center p-2 text-[10px] font-bold border-r border-border-main last:border-r-0 ${
                        isToday ? "bg-accent-light text-accent border-x border-accent/20" : "text-txt-secondary"
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="opacity-60">{dayName}</span>
                        <span className={`text-xs font-black ${isToday ? "underline" : ""}`}>{dayNum}</span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Habit Rows */}
            <tbody>
              {activeHabits.map((habit, rowIndex) => (
                <tr
                  key={habit.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, rowIndex)}
                  onDragEnter={() => handleDragEnter(rowIndex)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => e.preventDefault()}
                  onContextMenu={(e) => handleContextMenu(e, habit.id)}
                  className={`border-b border-border-main last:border-b-0 hover:bg-bg-sidebar/50 transition-colors ${
                    dragOverRow.current === rowIndex ? "bg-accent-light/30 border-t-2 border-accent" : ""
                  }`}
                >
                  {/* Habit info cell (Sticky Left) */}
                  <td className="sticky left-0 z-10 bg-bg-card border-r border-border-main p-3 flex items-center justify-between group shadow-[2px_0_5px_rgba(0,0,0,0.01)]">
                    <div className="flex items-center gap-2 overflow-hidden">
                      {/* Drag handle */}
                      <button className="cursor-grab text-txt-tertiary hover:text-txt-secondary p-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        <GripVertical size={14} />
                      </button>
                      
                      {/* Icon & Color Dot */}
                      <div
                        className="flex h-7 w-7 items-center justify-center rounded-lg shadow-sm shrink-0"
                        style={{ backgroundColor: `${habit.color}15`, color: habit.color }}
                      >
                        <DynamicIcon name={habit.icon} size={15} />
                      </div>

                      {/* Text details */}
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-txt-primary truncate">
                          {habit.name}
                        </span>
                        <span className="text-[10px] text-txt-tertiary font-medium">
                          {habit.category} {habit.target > 1 ? `(Goal: ${habit.target} ${habit.unit})` : ""}
                        </span>
                      </div>
                    </div>

                    {/* Edit button */}
                    <button
                      onClick={() => setEditingHabit(habit)}
                      className="p-1 rounded-md text-txt-tertiary hover:text-accent hover:bg-bg-sidebar opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit2 size={12} />
                    </button>
                  </td>

                  {/* Day tracker cells */}
                  {dateStrings.map((dateStr, colIndex) => {
                    const log = state.completions[dateStr]?.[habit.id];
                    const isCompleted = log?.completed || false;
                    const val = log?.value || 0;
                    
                    const isCellFocused = focusedCell?.row === rowIndex && focusedCell?.col === colIndex;
                    const isToday = dateStr === getDateString(new Date());

                    return (
                      <td
                        key={dateStr}
                        onClick={() => {
                          setFocusedCell({ row: rowIndex, col: colIndex });
                          if (habit.target === 1) {
                            toggleCompletion(dateStr, habit.id);
                          }
                        }}
                        className={`text-center p-1 border-r border-border-main last:border-r-0 select-none cursor-pointer relative ${
                          isCellFocused ? "ring-2 ring-accent ring-inset" : ""
                        } ${isToday ? "bg-accent-light/10" : ""}`}
                      >
                        {habit.target === 1 ? (
                          // Simple Checkbox Style
                          <div className="flex items-center justify-center h-8">
                            <div
                              className={`h-5 w-5 rounded-md border flex items-center justify-center transition-all ${
                                isCompleted
                                  ? "border-transparent text-white shadow-sm"
                                  : "border-border-main hover:border-txt-secondary"
                              }`}
                              style={{
                                backgroundColor: isCompleted ? habit.color : "transparent"
                              }}
                            >
                              {isCompleted && <DynamicIcon name="Check" size={13} strokeWidth={3} />}
                            </div>
                          </div>
                        ) : (
                          // Numeric Target Style with controls
                          <div className="flex flex-col items-center justify-center h-8">
                            <span className="text-[10px] font-black text-txt-primary">
                              {val}
                            </span>
                            <span className="text-[8px] text-txt-tertiary uppercase leading-none font-bold">
                              /{habit.target}
                            </span>

                            {/* Small Quick-increment overlays shown on hover/focus */}
                            <div className="absolute inset-0 flex items-center justify-between px-1 opacity-0 hover:opacity-100 bg-bg-card/90 transition-opacity">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCompletion(dateStr, habit.id, Math.max(0, val - 1));
                                }}
                                className="h-5 w-4 bg-border-main hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/40 rounded flex items-center justify-center text-[10px] font-bold"
                              >
                                -
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCompletion(dateStr, habit.id, Math.min(habit.target, val + 1));
                                }}
                                className="h-5 w-4 bg-border-main hover:bg-green-100 hover:text-green-600 dark:hover:bg-green-950/40 rounded flex items-center justify-center text-[10px] font-bold"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}

              {activeHabits.length === 0 && (
                <tr>
                  <td colSpan={dateStrings.length + 1} className="p-8 text-center text-txt-secondary">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle size={24} className="text-txt-tertiary" />
                      <p className="text-xs font-semibold">No active habits logged for this filter.</p>
                      <button
                        onClick={onQuickAddOpen}
                        className="text-xs font-bold text-accent hover:underline mt-1"
                      >
                        Create a habit to get started
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right Click Context Menu Overlay */}
      {contextMenu && (
        <div
          className="fixed z-50 w-44 rounded-xl border border-border-main bg-bg-card p-1 shadow-premium glassmorphism flex flex-col"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              const h = activeHabits.find((item) => item.id === contextMenu.habitId);
              if (h) setEditingHabit(h);
              setContextMenu(null);
            }}
            className="flex items-center gap-2 w-full text-left rounded-lg px-2.5 py-1.5 text-xs text-txt-secondary hover:text-txt-primary hover:bg-border-main transition-colors"
          >
            <Edit2 size={12} /> Edit Habit
          </button>
          <button
            onClick={() => {
              duplicateHabit(contextMenu.habitId);
              setContextMenu(null);
            }}
            className="flex items-center gap-2 w-full text-left rounded-lg px-2.5 py-1.5 text-xs text-txt-secondary hover:text-txt-primary hover:bg-border-main transition-colors"
          >
            <Copy size={12} /> Duplicate
          </button>
          <button
            onClick={() => {
              archiveHabit(contextMenu.habitId);
              setContextMenu(null);
            }}
            className="flex items-center gap-2 w-full text-left rounded-lg px-2.5 py-1.5 text-xs text-txt-secondary hover:text-txt-primary hover:bg-border-main transition-colors"
          >
            <Archive size={12} /> Archive Habit
          </button>
          <hr className="border-border-main my-1" />
          <button
            onClick={() => {
              deleteHabit(contextMenu.habitId);
              setContextMenu(null);
            }}
            className="flex items-center gap-2 w-full text-left rounded-lg px-2.5 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
          >
            <Trash2 size={12} /> Delete Habit
          </button>
        </div>
      )}

      {/* Edit Habit Modal */}
      {editingHabit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border-main bg-bg-card p-6 shadow-premium flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center">
              <h3 className="text-md font-bold text-txt-primary">Edit Habit Details</h3>
              <button
                onClick={() => setEditingHabit(null)}
                className="p-1 rounded-md text-txt-tertiary hover:text-txt-secondary hover:bg-bg-sidebar"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={saveHabitEdit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                  Habit Name
                </label>
                <input
                  type="text"
                  required
                  value={editingHabit.name}
                  onChange={(e) => setEditingHabit({ ...editingHabit, name: e.target.value })}
                  className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Category
                  </label>
                  <select
                    value={editingHabit.category}
                    onChange={(e) => setEditingHabit({ ...editingHabit, category: e.target.value })}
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
                    Color Accent
                  </label>
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="color"
                      value={editingHabit.color}
                      onChange={(e) => setEditingHabit({ ...editingHabit, color: e.target.value })}
                      className="h-8 w-8 cursor-pointer rounded border border-border-main p-0"
                    />
                    <span className="text-xs font-mono text-txt-secondary">{editingHabit.color}</span>
                  </div>
                </div>
              </div>

              {/* Icon Selector */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                  Icon
                </label>
                <div className="grid grid-cols-6 gap-2 border border-border-main rounded-xl p-3 bg-bg-sidebar max-h-32 overflow-y-auto">
                  {AVAILABLE_ICONS.map((iconName) => {
                    const isSelected = editingHabit.icon === iconName;
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setEditingHabit({ ...editingHabit, icon: iconName })}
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

              {/* Daily Target settings */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Daily Target
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingHabit.target}
                    onChange={(e) => setEditingHabit({ ...editingHabit, target: Math.max(1, parseInt(e.target.value) || 1) })}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Measurement Unit
                  </label>
                  <input
                    type="text"
                    disabled={editingHabit.target === 1}
                    value={editingHabit.target === 1 ? "" : editingHabit.unit}
                    onChange={(e) => setEditingHabit({ ...editingHabit, unit: e.target.value })}
                    placeholder={editingHabit.target === 1 ? "N/A" : "cups, mins, etc"}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border-main pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    deleteHabit(editingHabit.id);
                    setEditingHabit(null);
                  }}
                  className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 font-bold hover:underline"
                >
                  <Trash2 size={13} /> Delete Habit
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingHabit(null)}
                    className="rounded-lg border border-border-main px-4 py-2 text-xs font-semibold text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
