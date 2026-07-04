"use client";

import { useEffect } from "react";
import { useHabits } from "@/context/HabitContext";

interface ShortcutsProps {
  onSearchToggle: () => void;
  onNavigate: (tab: string) => void;
  onQuickAdd: () => void;
}

export const useKeyboardShortcuts = ({
  onSearchToggle,
  onNavigate,
  onQuickAdd
}: ShortcutsProps) => {
  const { undo, redo, canUndo, canRedo } = useHabits();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in text inputs or textareas
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === "INPUT" ||
          activeEl.tagName === "TEXTAREA" ||
          activeEl.getAttribute("contenteditable") === "true");

      // Search Toggle: Cmd + K or Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onSearchToggle();
        return;
      }

      if (isInput) return;

      // Undo: Meta+Z or just Z
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) || e.key.toLowerCase() === "z") {
        if (canUndo) {
          e.preventDefault();
          undo();
        }
        return;
      }

      // Redo: Meta+Y or Shift+Meta+Z or Y
      if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "z") ||
        e.key.toLowerCase() === "y"
      ) {
        if (canRedo) {
          e.preventDefault();
          redo();
        }
        return;
      }

      // Quick Actions
      if (e.key.toLowerCase() === "a") {
        e.preventDefault();
        onQuickAdd();
        return;
      }

      // Quick Navigation: Numbers 1-9 to navigate tabs
      const num = parseInt(e.key);
      if (!isNaN(num) && num >= 1 && num <= 9) {
        const tabs = [
          "dashboard",
          "tracker",
          "calendar",
          "analytics",
          "sleep",
          "mood",
          "goals",
          "notes",
          "settings"
        ];
        const tab = tabs[num - 1];
        if (tab) {
          e.preventDefault();
          onNavigate(tab);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo, canUndo, canRedo, onSearchToggle, onNavigate, onQuickAdd]);
};
