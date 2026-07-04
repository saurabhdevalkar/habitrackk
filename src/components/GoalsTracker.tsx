"use client";

import React, { useState } from "react";
import { useHabits, Goal } from "@/context/HabitContext";
import { Target, Calendar, Plus, X, Trash2, PlusCircle, MinusCircle, Award } from "lucide-react";
import { motion } from "framer-motion";

export const GoalsTracker: React.FC = () => {
  const { state, addGoal, updateGoal, deleteGoal } = useHabits();

  // Dialog state
  const [isOpen, setIsOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTarget, setNewTarget] = useState(10);
  const [newCurrent, setNewCurrent] = useState(0);
  const [newUnit, setNewUnit] = useState("sessions");
  const [newDate, setNewDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate) return;
    addGoal({
      title: newTitle,
      targetValue: newTarget,
      currentValue: newCurrent,
      unit: newUnit,
      targetDate: newDate
    });
    // Reset Form
    setNewTitle("");
    setNewTarget(10);
    setNewCurrent(0);
    setNewUnit("sessions");
    setNewDate("");
    setIsOpen(false);
  };

  // Helper: compute remaining days
  const getRemainingDays = (targetDateStr: string) => {
    const target = new Date(targetDateStr);
    const today = new Date();
    // Reset times
    target.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    const diff = target.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      {/* View Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-black text-txt-primary">Goals Tracker</h2>
          <p className="text-xs text-txt-secondary mt-1">
            Establish and track your long-term milestones. Increment counts directly from your cards.
          </p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="flex h-9 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-white hover:bg-accent-hover shadow-sm transition-all duration-200"
        >
          <Plus size={15} strokeWidth={2.5} />
          Create Goal
        </button>
      </div>

      {/* Goals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.goals.map((goal) => {
          const remDays = getRemainingDays(goal.targetDate);
          const percent = Math.min(Math.round((goal.currentValue / goal.targetValue) * 100), 100);
          const isCompleted = goal.completed || percent >= 100;

          return (
            <motion.div
              key={goal.id}
              whileHover={{ y: -3 }}
              className={`rounded-2xl border bg-bg-card p-5 shadow-premium flex flex-col justify-between min-h-[200px] relative overflow-hidden transition-colors ${
                isCompleted ? "border-accent/40 bg-accent-light/5" : "border-border-main"
              }`}
            >
              {/* Completed Watermark Badge */}
              {isCompleted && (
                <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white shadow-sm">
                  <Award size={14} />
                </div>
              )}

              {/* Goal Info */}
              <div className="flex flex-col gap-1 pr-6">
                <span className="text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-1">
                  <Target size={12} /> Milestone
                </span>
                <h3 className="text-sm font-black text-txt-primary leading-tight mt-1 truncate" title={goal.title}>
                  {goal.title}
                </h3>
                <span className="text-[10px] text-txt-tertiary font-bold uppercase tracking-wider flex items-center gap-1.5 mt-1">
                  <Calendar size={11} /> Target: {goal.targetDate}
                </span>
              </div>

              {/* Goal Progress Section */}
              <div className="my-5 flex flex-col gap-2">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-txt-secondary font-medium">
                    {percent}% completed
                  </span>
                  <span className="text-txt-primary font-black">
                    {goal.currentValue}/{goal.targetValue} <span className="font-medium text-txt-secondary">{goal.unit}</span>
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-2.5 w-full rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-border-main/60">
                {/* Remaining indicator */}
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  isCompleted ? "text-accent" : remDays < 0 ? "text-red-500" : "text-txt-secondary"
                }`}>
                  {isCompleted
                    ? "Completed"
                    : remDays < 0
                    ? "Overdue"
                    : remDays === 0
                    ? "Due Today"
                    : `${remDays} days left`}
                </span>

                {/* Quick edit count */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateGoal(goal.id, { currentValue: Math.max(0, goal.currentValue - 1) })}
                    className="p-1 rounded text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary"
                    disabled={goal.currentValue === 0}
                  >
                    <MinusCircle size={15} />
                  </button>
                  <button
                    onClick={() => updateGoal(goal.id, { currentValue: Math.min(goal.targetValue, goal.currentValue + 1) })}
                    className="p-1 rounded text-txt-secondary hover:bg-bg-sidebar hover:text-accent"
                    disabled={isCompleted}
                  >
                    <PlusCircle size={15} />
                  </button>
                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="p-1 rounded text-txt-tertiary hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                    title="Delete Goal"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {state.goals.length === 0 && (
          <div className="col-span-full border border-dashed border-border-main rounded-2xl p-12 text-center text-txt-secondary">
            <Target size={36} className="text-txt-tertiary mx-auto mb-2" />
            <p className="text-sm font-semibold">No goals set yet.</p>
            <button
              onClick={() => setIsOpen(true)}
              className="text-xs font-bold text-accent hover:underline mt-1"
            >
              Set your first milestone
            </button>
          </div>
        )}
      </div>

      {/* Create Goal Dialog Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border-main bg-bg-card p-6 shadow-premium flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center">
              <h3 className="text-md font-bold text-txt-primary">Create New Goal</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-txt-tertiary hover:text-txt-secondary hover:bg-bg-sidebar"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                  Goal / Milestone Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 20 books"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Target Numeric Value
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newTarget}
                    onChange={(e) => setNewTarget(Math.max(1, parseInt(e.target.value) || 1))}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Measurement Unit
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. books, days, hours"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Initial Current Progress
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newCurrent}
                    onChange={(e) => setNewCurrent(Math.max(0, parseInt(e.target.value) || 0))}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-txt-secondary">
                    Target Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="rounded-lg border border-border-main bg-bg-sidebar p-2 text-sm text-txt-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border-main pt-4 mt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border border-border-main px-4 py-2 text-xs font-semibold text-txt-secondary hover:bg-bg-sidebar hover:text-txt-primary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
                >
                  Set Goal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
