"use client";

import React, { useState } from "react";
import type { Note, NoteBook, View } from "../types";

const NOTEBOOK_STORAGE_KEY = "omni_notebooks_v1";
const NEW_ITEM = "__new__";

function isNotebookList(value: unknown): value is NoteBook[] {
  if (!Array.isArray(value)) return false;

  return value.every((notebook: unknown) => {
    if (typeof notebook !== "object" || notebook === null) return false;
    const candidate = notebook as Record<string, unknown>;
    if (
      typeof candidate.id !== "string" ||
      typeof candidate.title !== "string" ||
      typeof candidate.dateCreated !== "string" ||
      !Array.isArray(candidate.notes)
    ) {
      return false;
    }

    return candidate.notes.every((note: unknown) => {
      if (typeof note !== "object" || note === null) return false;
      const noteCandidate = note as Record<string, unknown>;
      return (
        typeof noteCandidate.id === "string" &&
        typeof noteCandidate.title === "string" &&
        typeof noteCandidate.dateCreated === "string" &&
        typeof noteCandidate.noteContent === "string" &&
        Array.isArray(noteCandidate.tags)
      );
    });
  });
}

function createId() {
  return Math.random().toString(36).slice(2, 10);
}

function formatCell(value: string) {
  return value.replace(/\r?\n/g, "<br>").replace(/\|/g, "\\|");
}

function makeMarkdownTable(title: string, cells: string[][]) {
  const tableTitle = title.trim().replace(/\r?\n/g, " ") || "Table";
  const header = `| ${cells[0].map(formatCell).join(" | ")} |`;
  const divider = `| ${cells[0].map(() => "---").join(" | ")} |`;
  const rows = cells.slice(1).map((row) => `| ${row.map(formatCell).join(" | ")} |`);
  return [`### ${tableTitle}`, "", header, divider, ...rows].join("\n");
}

function appendContent(existingContent: string, table: string) {
  return existingContent.trim() ? `${existingContent}\n\n${table}` : table;
}

export default function QuickTable({
  setView,
}: {
  setView: React.Dispatch<React.SetStateAction<View>>;
}) {
  const [title, setTitle] = useState("New Table");
  const [cells, setCells] = useState<string[][]>([
    ["", ""],
    ["", ""],
  ]);
  const [showSendModal, setShowSendModal] = useState(false);
  const [notebooks, setNotebooks] = useState<NoteBook[]>([]);
  const [selectedNotebookId, setSelectedNotebookId] = useState(NEW_ITEM);
  const [selectedNoteId, setSelectedNoteId] = useState(NEW_ITEM);
  const [newNotebookTitle, setNewNotebookTitle] = useState("Quick Table Notebook");
  const [newNoteTitle, setNewNoteTitle] = useState("New Table");
  const [storageError, setStorageError] = useState("");

  const selectedNotebook = notebooks.find((notebook) => notebook.id === selectedNotebookId);
  const availableNotes = selectedNotebook?.notes ?? [];

  function updateCell(rowIndex: number, columnIndex: number, value: string) {
    setCells((current) =>
      current.map((row, currentRowIndex) =>
        currentRowIndex === rowIndex
          ? row.map((cell, currentColumnIndex) =>
              currentColumnIndex === columnIndex ? value : cell
            )
          : row
      )
    );
  }

  function addRow() {
    setCells((current) => [...current, Array.from({ length: current[0].length }, () => "")]);
  }

  function removeRow() {
    setCells((current) => (current.length > 1 ? current.slice(0, -1) : current));
  }

  function addColumn() {
    setCells((current) => current.map((row) => [...row, ""]));
  }

  function removeColumn() {
    setCells((current) =>
      current[0].length > 1 ? current.map((row) => row.slice(0, -1)) : current
    );
  }

  function openSendModal() {
    setStorageError("");
    try {
      const raw = localStorage.getItem(NOTEBOOK_STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (!isNotebookList(parsed)) {
        throw new Error("Saved notebook data is not in the expected format.");
      }

      setNotebooks(parsed);
      const firstNotebook = parsed[0];
      setSelectedNotebookId(firstNotebook?.id ?? NEW_ITEM);
      setSelectedNoteId(firstNotebook?.notes[0]?.id ?? NEW_ITEM);
      setNewNotebookTitle("Quick Table Notebook");
      setNewNoteTitle(title.trim() || "New Table");
    } catch (error) {
      setNotebooks([]);
      setSelectedNotebookId(NEW_ITEM);
      setSelectedNoteId(NEW_ITEM);
      setStorageError(
        `Could not read saved notebooks: ${
          error instanceof Error ? error.message : "Unknown storage error."
        }`
      );
    }
    setShowSendModal(true);
  }

  function sendToNotebook() {
    if (storageError) return;

    const table = makeMarkdownTable(title, cells);
    const now = new Date().toISOString();
    let updatedNotebooks: NoteBook[];

    if (selectedNotebookId === NEW_ITEM) {
      if (!newNotebookTitle.trim() || !newNoteTitle.trim()) return;

      const newNote: Note = {
        id: createId(),
        title: newNoteTitle.trim(),
        dateCreated: now,
        noteContent: table,
        tags: [],
      };
      const newNotebook: NoteBook = {
        id: createId(),
        title: newNotebookTitle.trim(),
        dateCreated: now,
        color: "#7be8ff",
        notes: [newNote],
      };
      updatedNotebooks = [newNotebook, ...notebooks].slice(0, 20);
    } else if (selectedNoteId === NEW_ITEM) {
      if (!selectedNotebook || !newNoteTitle.trim()) return;

      const newNote: Note = {
        id: createId(),
        title: newNoteTitle.trim(),
        dateCreated: now,
        noteContent: table,
        tags: [],
      };
      updatedNotebooks = notebooks.map((notebook) =>
        notebook.id === selectedNotebook.id
          ? { ...notebook, notes: [newNote, ...notebook.notes] }
          : notebook
      );
    } else {
      if (!selectedNotebook || !availableNotes.some((note) => note.id === selectedNoteId)) return;

      updatedNotebooks = notebooks.map((notebook) =>
        notebook.id === selectedNotebook.id
          ? {
              ...notebook,
              notes: notebook.notes.map((note) =>
                note.id === selectedNoteId
                  ? { ...note, noteContent: appendContent(note.noteContent, table) }
                  : note
              ),
            }
          : notebook
      );
    }

    try {
      localStorage.setItem(NOTEBOOK_STORAGE_KEY, JSON.stringify(updatedNotebooks));
    } catch (error) {
      setStorageError(
        `Could not save to browser storage: ${
          error instanceof Error ? error.message : "Unknown storage error."
        }`
      );
      return;
    }

    setShowSendModal(false);
    setView("notebook");
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--accent)]">Quick Table</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Build a table and add it to one of your Notebook notes.
          </p>
        </div>
        <button
          type="button"
          onClick={openSendModal}
          className="rounded border border-white/15 bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-700"
        >
          Send to Notebook
        </button>
      </div>

      <label className="mb-5 block">
        <span className="mb-2 block text-sm font-medium">Table title</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          className="w-full rounded border border-white/15 bg-black/20 px-3 py-2"
          aria-label="Table title"
        />
      </label>

      <div className="mb-3 flex flex-wrap gap-2">
        <button type="button" onClick={addRow} className="rounded border px-3 py-1.5 hover:bg-white/5">
          Add row
        </button>
        <button
          type="button"
          onClick={removeRow}
          disabled={cells.length <= 1}
          className="rounded border px-3 py-1.5 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove last row
        </button>
        <button type="button" onClick={addColumn} className="rounded border px-3 py-1.5 hover:bg-white/5">
          Add column
        </button>
        <button
          type="button"
          onClick={removeColumn}
          disabled={cells[0].length <= 1}
          className="rounded border px-3 py-1.5 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove last column
        </button>
      </div>

      <p className="mb-3 text-xs text-[var(--muted)]">
        The first row becomes the table&apos;s header row in the note.
      </p>
      <div className="overflow-x-auto rounded border border-white/10">
        <table className="min-w-full border-collapse">
          <tbody>
            {cells.map((row, rowIndex) => (
              <tr key={rowIndex} className={rowIndex === 0 ? "bg-white/5" : ""}>
                {row.map((cell, columnIndex) => (
                  <td key={columnIndex} className="min-w-40 border border-white/10 p-1.5">
                    <input
                      value={cell}
                      onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                      className="w-full min-w-32 rounded bg-transparent px-2 py-2 outline-none focus:ring-1 focus:ring-[var(--accent)]"
                      aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showSendModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4"
          onClick={() => setShowSendModal(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="quick-table-send-title"
            className="w-full max-w-lg rounded-xl border border-white/15 bg-[var(--background)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="quick-table-send-title" className="mb-5 text-2xl font-bold">
              Send table to Notebook
            </h2>

            {storageError && (
              <p role="alert" className="mb-4 rounded border border-red-500/50 bg-red-500/10 p-3 text-sm text-red-200">
                {storageError}
              </p>
            )}

            <div className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Notebook</span>
                <select
                  value={selectedNotebookId}
                  onChange={(event) => {
                    const notebookId = event.target.value;
                    const notebook = notebooks.find((item) => item.id === notebookId);
                    setSelectedNotebookId(notebookId);
                    setSelectedNoteId(notebook?.notes[0]?.id ?? NEW_ITEM);
                  }}
                  className="w-full rounded border border-white/15 bg-[var(--background)] px-3 py-2"
                  disabled={!!storageError}
                >
                  {notebooks.map((notebook) => (
                    <option key={notebook.id} value={notebook.id}>
                      {notebook.title}
                    </option>
                  ))}
                  <option value={NEW_ITEM}>New notebook</option>
                </select>
              </label>

              {selectedNotebookId === NEW_ITEM && (
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">New notebook name</span>
                  <input
                    value={newNotebookTitle}
                    onChange={(event) => setNewNotebookTitle(event.target.value)}
                    maxLength={20}
                    className="w-full rounded border border-white/15 bg-black/20 px-3 py-2"
                    placeholder="Notebook name"
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm font-medium">Note</span>
                <select
                  value={selectedNotebookId === NEW_ITEM ? NEW_ITEM : selectedNoteId}
                  onChange={(event) => setSelectedNoteId(event.target.value)}
                  className="w-full rounded border border-white/15 bg-[var(--background)] px-3 py-2"
                  disabled={selectedNotebookId === NEW_ITEM || !!storageError}
                >
                  {availableNotes.map((note) => (
                    <option key={note.id} value={note.id}>
                      {note.title || "Untitled"}
                    </option>
                  ))}
                  <option value={NEW_ITEM}>New note</option>
                </select>
              </label>

              {(selectedNotebookId === NEW_ITEM || selectedNoteId === NEW_ITEM) && (
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">New note name</span>
                  <input
                    value={newNoteTitle}
                    onChange={(event) => setNewNoteTitle(event.target.value)}
                    maxLength={100}
                    className="w-full rounded border border-white/15 bg-black/20 px-3 py-2"
                    placeholder="Note name"
                  />
                </label>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSendModal(false)}
                className="rounded border px-4 py-2 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={sendToNotebook}
                disabled={
                  !!storageError ||
                  (selectedNotebookId === NEW_ITEM && !newNotebookTitle.trim()) ||
                  ((selectedNotebookId === NEW_ITEM || selectedNoteId === NEW_ITEM) &&
                    !newNoteTitle.trim())
                }
                className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add to Notebook
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
