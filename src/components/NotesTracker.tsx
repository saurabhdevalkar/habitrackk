"use client";

import React, { useState } from "react";
import { useHabits, Note } from "@/context/HabitContext";
import { FileText, Search, Pin, Plus, Trash2, Calendar, Eye, Edit3, CheckCircle, Clock } from "lucide-react";
import { getDateString } from "@/utils/dateUtils";

export const NotesTracker: React.FC = () => {
  const { state, addNote, updateNote, deleteNote } = useHabits();

  // Active note selection
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    state.notes[0]?.id || null
  );
  
  // Editor states
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const activeNote = state.notes.find((n) => n.id === selectedNoteId);

  // Filter notes
  const filteredNotes = state.notes.filter((note) => {
    const query = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query)
    );
  });

  // Sort notes: Pinned first, then by updatedAt desc
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  // Create a blank note or a Daily Journal linked note
  const handleCreateNote = (isJournal: boolean) => {
    const todayStr = getDateString(new Date());
    
    // Check if daily journal already exists
    if (isJournal) {
      const existingJournal = state.notes.find((n) => n.dateStr === todayStr);
      if (existingJournal) {
        setSelectedNoteId(existingJournal.id);
        setIsEditing(false);
        return;
      }
    }

    const title = isJournal
      ? `📓 Daily Journal - ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
      : "Untitled Note";

    const content = isJournal
      ? `# Daily Reflection\n\n- How was your day?\n- What did you accomplish?\n- What can you improve tomorrow?\n\n## Habits Checklist\n- [ ] Deep work session completed\n- [ ] Stretched and worked out`
      : "# New Note\n\nStart writing here...";

    const newId = crypto.randomUUID();
    addNote({
      title,
      content,
      pinned: false,
      dateStr: isJournal ? todayStr : undefined
    });

    // We need to set active selection. Since context update is state-driven, we look for the new note
    setSelectedNoteId(newId);
    // Workaround: since addNote generates the UUID inside context, let's select it by keeping a timeout or let context update handle it. We can inspect the state inside context and capture it. Or we can just select the first element since it gets unshifted to front.
    setTimeout(() => {
      // Find the most recent note
      setSelectedNoteId((prev) => {
        // Find notes and select the newest
        return state.notes[0]?.id || prev;
      });
      setIsEditing(true);
    }, 50);
  };

  // Safe markdown checklist toggle handler: replaces - [ ] with - [x] and vice versa
  const toggleMarkdownCheckbox = (index: number) => {
    if (!activeNote) return;
    
    let checkboxCount = 0;
    const lines = activeNote.content.split("\n");
    
    const updatedLines = lines.map((line) => {
      if (line.match(/^-\s\[\s\]\s/) || line.match(/^-\s\[x\]\s/)) {
        if (checkboxCount === index) {
          checkboxCount++;
          if (line.startsWith("- [ ]")) {
            return line.replace("- [ ]", "- [x]");
          } else {
            return line.replace("- [x]", "- [ ]");
          }
        }
        checkboxCount++;
      }
      return line;
    });

    updateNote(activeNote.id, { content: updatedLines.join("\n") });
  };

  // Premium markdown parser
  const renderMarkdown = (text: string) => {
    const lines = text.split("\n");
    let checklistIndex = 0;

    return lines.map((line, idx) => {
      // Headings
      if (line.startsWith("# ")) {
        return (
          <h1 key={idx} className="text-xl font-black text-txt-primary border-b border-border-main pb-2 mt-4 mb-2">
            {line.substring(2)}
          </h1>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h2 key={idx} className="text-md font-bold text-txt-primary mt-4 mb-1">
            {line.substring(3)}
          </h2>
        );
      }
      if (line.startsWith("### ")) {
        return (
          <h3 key={idx} className="text-sm font-bold text-txt-secondary mt-3 mb-1">
            {line.substring(4)}
          </h3>
        );
      }

      // Checkboxes: - [ ] or - [x]
      const isUnchecked = line.match(/^-\s\[\s\]\s/);
      const isChecked = line.match(/^-\s\[x\]\s/);

      if (isUnchecked || isChecked) {
        const textContent = line.substring(6);
        const currentIndex = checklistIndex;
        checklistIndex++;

        return (
          <div key={idx} className="flex items-start gap-2.5 my-1.5 pl-1 select-none">
            <input
              type="checkbox"
              checked={!!isChecked}
              onChange={() => toggleMarkdownCheckbox(currentIndex)}
              className="h-4 w-4 rounded border-border-main text-accent focus:ring-accent accent-accent mt-0.5 cursor-pointer"
            />
            <span className={`text-xs text-txt-primary ${isChecked ? "line-through text-txt-tertiary" : ""}`}>
              {textContent}
            </span>
          </div>
        );
      }

      // Standard lists
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <li key={idx} className="text-xs text-txt-secondary list-disc pl-1 ml-4 my-1">
            {line.substring(2)}
          </li>
        );
      }

      // Separators
      if (line === "---") {
        return <hr key={idx} className="border-border-main my-4" />;
      }

      // Plain lines
      return line.trim() === "" ? (
        <div key={idx} className="h-2" />
      ) : (
        <p key={idx} className="text-xs text-txt-secondary leading-relaxed my-1">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Sidebar List (left, width 72) */}
      <div className="w-72 border-r border-border-main bg-bg-sidebar flex flex-col overflow-hidden">
        {/* Actions header */}
        <div className="p-4 border-b border-border-main flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-txt-tertiary">Notes list</span>
            <div className="flex gap-1">
              <button
                onClick={() => handleCreateNote(true)}
                title="Create Daily Journal Entry"
                className="p-1 rounded-lg text-accent hover:bg-accent-light"
              >
                <Calendar size={15} />
              </button>
              <button
                onClick={() => handleCreateNote(false)}
                title="Create Plain Note"
                className="p-1 rounded-lg text-accent hover:bg-accent-light"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 text-txt-tertiary" size={13} />
            <input
              type="text"
              placeholder="Search journals & notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-border-main bg-bg-card pl-8 pr-3 py-1.5 text-xs text-txt-primary focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Note Rows list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sortedNotes.map((note) => {
            const isSelected = note.id === selectedNoteId;
            return (
              <div
                key={note.id}
                onClick={() => {
                  setSelectedNoteId(note.id);
                  setIsEditing(false);
                }}
                className={`group p-3 rounded-xl cursor-pointer transition-colors relative flex flex-col gap-1 ${
                  isSelected ? "bg-accent-light/35" : "hover:bg-bg-card"
                }`}
              >
                {/* Note title */}
                <div className="flex justify-between items-start">
                  <span className={`text-xs font-bold truncate pr-3 ${
                    isSelected ? "text-accent" : "text-txt-primary"
                  }`}>
                    {note.title}
                  </span>
                  {note.pinned && (
                    <Pin size={11} className="text-accent shrink-0 mt-0.5" fill="currentColor" />
                  )}
                </div>

                {/* Subtext preview */}
                <span className="text-[10px] text-txt-tertiary line-clamp-1">
                  {note.content.replace(/[#*-\[\]]/g, "").trim() || "No text content"}
                </span>

                {/* Update stamp */}
                <span className="text-[8px] text-txt-tertiary font-medium flex items-center gap-0.5 mt-1">
                  <Clock size={8} /> {new Date(note.updatedAt).toLocaleDateString()}
                </span>

                {/* Date journal indicator */}
                {note.dateStr && (
                  <span className="absolute right-3 bottom-3 text-[8px] font-bold text-accent px-1.5 py-0.5 rounded bg-accent-light">
                    Journal
                  </span>
                )}
              </div>
            );
          })}

          {sortedNotes.length === 0 && (
            <p className="text-center text-txt-tertiary text-xs py-8">No notes found</p>
          )}
        </div>
      </div>

      {/* Editor Panel (right, flex-1) */}
      <div className="flex-1 bg-bg-card flex flex-col overflow-hidden">
        {activeNote ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Action Bar */}
            <div className="flex justify-between items-center px-6 py-3 border-b border-border-main bg-bg-sidebar/35 shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-txt-secondary flex items-center gap-1">
                  <FileText size={14} /> Note Info
                </span>
                
                {/* Link to calendar indicator if applicable */}
                {activeNote.dateStr && (
                  <span className="text-[9px] font-black text-accent bg-accent-light px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Calendar size={9} /> Linked to {activeNote.dateStr}
                  </span>
                )}
              </div>

              {/* Toolbar */}
              <div className="flex items-center gap-2">
                {/* Pin Note */}
                <button
                  onClick={() => updateNote(activeNote.id, { pinned: !activeNote.pinned })}
                  title={activeNote.pinned ? "Unpin note" : "Pin note"}
                  className={`p-1.5 rounded-lg border border-border-main bg-bg-card transition-all ${
                    activeNote.pinned
                      ? "text-accent border-accent/40 bg-accent-light/20"
                      : "text-txt-secondary hover:text-txt-primary"
                  }`}
                >
                  <Pin size={13} fill={activeNote.pinned ? "currentColor" : "none"} />
                </button>

                {/* Edit / View Mode Toggle */}
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex h-7 items-center gap-1 rounded-lg border border-border-main bg-bg-card px-2.5 text-[11px] font-bold text-txt-secondary hover:text-txt-primary"
                >
                  {isEditing ? (
                    <>
                      <Eye size={12} /> Preview
                    </>
                  ) : (
                    <>
                      <Edit3 size={12} /> Edit
                    </>
                  )}
                </button>

                {/* Delete Note */}
                <button
                  onClick={() => {
                    deleteNote(activeNote.id);
                    setSelectedNoteId(state.notes.find((n) => n.id !== activeNote.id)?.id || null);
                  }}
                  className="p-1.5 rounded-lg border border-border-main bg-bg-card text-txt-secondary hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                  title="Delete Note"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {/* Note Editor Area */}
            <div className="flex-1 overflow-y-auto p-8 flex flex-col max-w-3xl mx-auto w-full gap-4">
              {/* Title input */}
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                placeholder="Note Title"
                className="text-2xl font-black text-txt-primary bg-transparent focus:outline-none w-full"
              />

              <hr className="border-border-main" />

              {/* Editor Textarea vs Markdown preview */}
              {isEditing ? (
                <textarea
                  value={activeNote.content}
                  onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                  placeholder="Write your markdown note here..."
                  className="flex-1 w-full bg-transparent text-xs leading-relaxed text-txt-primary focus:outline-none resize-none font-mono min-h-[300px]"
                />
              ) : (
                <div className="flex-grow prose prose-sm dark:prose-invert max-w-none text-left select-text">
                  {renderMarkdown(activeNote.content)}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-txt-tertiary gap-3">
            <FileText size={48} className="stroke-[1.5]" />
            <div className="text-center">
              <p className="text-sm font-semibold">No active notes.</p>
              <p className="text-xs">Click + to create a note or journal entry.</p>
            </div>
            <button
              onClick={() => handleCreateNote(false)}
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover shadow-sm mt-2"
            >
              Create Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
