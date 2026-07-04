"use client";

import React, { useRef, useState } from "react";
import { useHabits } from "@/context/HabitContext";
import { exportBackupJSON, exportToCSV, printToPDF } from "@/utils/exportUtils";
import {
  Settings,
  Sun,
  Moon,
  Type,
  LayoutGrid,
  Download,
  Upload,
  RefreshCw,
  FileSpreadsheet,
  Printer,
  Check
} from "lucide-react";

export const SettingsView: React.FC = () => {
  const { state, updateSettings, importBackup, resetAllData } = useHabits();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");

  const accents: { name: typeof state.settings.accentColor; label: string; color: string }[] = [
    { name: "green", label: "Emerald", color: "bg-emerald-600" },
    { name: "blue", label: "Ocean", color: "bg-blue-600" },
    { name: "purple", label: "Orchid", color: "bg-purple-600" },
    { name: "orange", label: "Sunset", color: "bg-orange-600" },
    { name: "red", label: "Coral", color: "bg-red-600" }
  ];

  // Handle JSON Import
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const success = importBackup(text);
      if (success) {
        setImportStatus("success");
        setTimeout(() => setImportStatus("idle"), 3000);
      } else {
        setImportStatus("error");
        setTimeout(() => setImportStatus("idle"), 3000);
      }
    };
    reader.readAsText(file);
  };

  const handleResetConfirm = () => {
    if (confirm("⚠️ WARNING: This will permanently delete all your habit logs, goals, journal notes, and settings! Are you sure?")) {
      resetAllData();
    }
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6 max-w-4xl">
      {/* View Header */}
      <div>
        <h2 className="text-2xl font-black text-txt-primary">Preferences</h2>
        <p className="text-xs text-txt-secondary mt-1">
          Customize your experience, manage user interfaces, change accent tokens, or export backup parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Style Settings Block */}
        <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 border-b border-border-main pb-2">
            <LayoutGrid size={14} className="text-accent" /> Appearance & Theme
          </h3>

          {/* Theme Mode selector */}
          <div className="flex justify-between items-center text-xs">
            <div className="flex flex-col">
              <span className="font-bold text-txt-primary">Color Theme</span>
              <span className="text-[10px] text-txt-tertiary">Select light or dark mode styling</span>
            </div>
            <div className="flex border border-border-main rounded-xl p-0.5 bg-bg-sidebar shadow-inner">
              <button
                onClick={() => updateSettings({ theme: "light" })}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all ${
                  state.settings.theme === "light"
                    ? "bg-bg-card text-accent shadow-sm"
                    : "text-txt-secondary hover:text-txt-primary"
                }`}
              >
                <Sun size={12} /> Light
              </button>
              <button
                onClick={() => updateSettings({ theme: "dark" })}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold transition-all ${
                  state.settings.theme === "dark"
                    ? "bg-bg-card text-accent shadow-sm"
                    : "text-txt-secondary hover:text-txt-primary"
                }`}
              >
                <Moon size={12} /> Dark
              </button>
            </div>
          </div>

          {/* Accent Color selector */}
          <div className="flex flex-col gap-2 text-xs">
            <div className="flex flex-col">
              <span className="font-bold text-txt-primary">Accent Palette</span>
              <span className="text-[10px] text-txt-tertiary">Choose color tags mapping dynamically to highlights</span>
            </div>
            <div className="flex items-center gap-3 mt-1.5">
              {accents.map((item) => {
                const isSelected = state.settings.accentColor === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => updateSettings({ accentColor: item.name })}
                    className={`relative h-8 w-8 rounded-full border flex items-center justify-center transition-transform hover:scale-105 ${
                      isSelected ? "border-txt-primary ring-2 ring-accent/30" : "border-transparent"
                    } ${item.color}`}
                    title={item.label}
                  >
                    {isSelected && <Check size={14} className="text-white font-bold" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text sizes */}
          <div className="flex justify-between items-center text-xs border-t border-border-main/50 pt-3">
            <div className="flex flex-col">
              <span className="font-bold text-txt-primary">Text Scale</span>
              <span className="text-[10px] text-txt-tertiary">Adjust base app typography</span>
            </div>
            <div className="flex border border-border-main rounded-xl p-0.5 bg-bg-sidebar">
              {(["sm", "base", "lg"] as const).map((sz) => {
                const isSelected = state.settings.fontSize === sz;
                return (
                  <button
                    key={sz}
                    onClick={() => updateSettings({ fontSize: sz })}
                    className={`px-3 py-1 rounded-lg font-bold capitalize transition-all ${
                      isSelected ? "bg-bg-card text-accent shadow-sm" : "text-txt-secondary hover:text-txt-primary"
                    }`}
                  >
                    {sz === "sm" ? "Small" : sz === "base" ? "Normal" : "Large"}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Layout density */}
          <div className="flex justify-between items-center text-xs border-t border-border-main/50 pt-3">
            <div className="flex flex-col">
              <span className="font-bold text-txt-primary">Layout Density</span>
              <span className="text-[10px] text-txt-tertiary">Toggle compact grid sizing filters</span>
            </div>
            <div className="flex border border-border-main rounded-xl p-0.5 bg-bg-sidebar">
              {(["compact", "comfortable"] as const).map((ld) => {
                const isSelected = state.settings.layoutMode === ld;
                return (
                  <button
                    key={ld}
                    onClick={() => updateSettings({ layoutMode: ld })}
                    className={`px-3 py-1 rounded-lg font-bold capitalize transition-all ${
                      isSelected ? "bg-bg-card text-accent shadow-sm" : "text-txt-secondary hover:text-txt-primary"
                    }`}
                  >
                    {ld}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Backup & System Operations Block */}
        <div className="rounded-2xl border border-border-main bg-bg-card p-5 shadow-premium flex flex-col gap-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-txt-tertiary flex items-center gap-1.5 border-b border-border-main pb-2">
            <Download size={14} className="text-accent" /> Data Backup & Security
          </h3>

          <p className="text-[11px] text-txt-secondary leading-relaxed -mt-2">
            Antigravity works completely client-side. Your habit files, completions, mood and sleep trackers reside exclusively on this device. Create backups to transfer data or safeguard progress.
          </p>

          <div className="grid grid-cols-2 gap-3 mt-1">
            {/* Export JSON */}
            <button
              onClick={() => exportBackupJSON(state)}
              className="flex items-center justify-center gap-2 rounded-xl border border-border-main bg-bg-sidebar py-2.5 text-xs font-bold text-txt-secondary hover:bg-border-main hover:text-txt-primary transition-all duration-200"
            >
              <Download size={13} /> Export JSON
            </button>

            {/* Import JSON */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 rounded-xl border border-border-main bg-bg-sidebar py-2.5 text-xs font-bold text-txt-secondary hover:bg-border-main hover:text-txt-primary transition-all duration-200"
            >
              <Upload size={13} /> Import Backup
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Export CSV */}
            <button
              onClick={() => exportToCSV(state)}
              className="flex items-center justify-center gap-2 rounded-xl border border-border-main bg-bg-sidebar py-2.5 text-xs font-bold text-txt-secondary hover:bg-border-main hover:text-txt-primary transition-all duration-200"
            >
              <FileSpreadsheet size={13} /> Export CSV
            </button>

            {/* Print layout PDF */}
            <button
              onClick={printToPDF}
              className="flex items-center justify-center gap-2 rounded-xl border border-border-main bg-bg-sidebar py-2.5 text-xs font-bold text-txt-secondary hover:bg-border-main hover:text-txt-primary transition-all duration-200"
            >
              <Printer size={13} /> Print as PDF
            </button>
          </div>

          {/* Import status display */}
          {importStatus === "success" && (
            <span className="text-[10px] font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/20 px-3 py-1.5 rounded-lg text-center">
              🎉 Backup imported successfully! Refreshing view...
            </span>
          )}
          {importStatus === "error" && (
            <span className="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg text-center">
              ❌ Invalid JSON backup file structure.
            </span>
          )}

          {/* Reset button */}
          <div className="border-t border-border-main pt-4 mt-1 flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-red-600 dark:text-red-400">Clear Space</span>
              <span className="text-[9px] text-txt-tertiary">Erase all logged information</span>
            </div>
            <button
              onClick={handleResetConfirm}
              className="flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-950 hover:bg-red-50 dark:hover:bg-red-950/25 px-3 py-1.5 text-xs font-bold text-red-600 dark:text-red-400 transition-colors"
            >
              <RefreshCw size={13} /> Reset Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
