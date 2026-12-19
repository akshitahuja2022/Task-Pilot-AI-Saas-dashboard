"use client";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Pill } from "@/components/ui-extra/Pill";
import { fmtDate } from "@/lib/format";
import type { Task, TaskStatus } from "@/types";

const COLUMNS: { key: TaskStatus; label: string }[] = [
    { key: "todo", label: "To Do" },
    { key: "in-progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
];

interface Props {
    tasks: Task[];
    onMove: (id: string, status: TaskStatus) => void;
    onEdit: (t: Task) => void;
    onDelete: (t: Task) => void;
}

export function KanbanBoard({ tasks, onMove, onEdit, onDelete }: Props) {
    const [overCol, setOverCol] = useState<TaskStatus | null>(null);

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {COLUMNS.map((col) => {
                const items = tasks.filter((t) => t.status === col.key);
                return (
                    <div
                        key={col.key}
                        onDragOver={(e) => { e.preventDefault(); setOverCol(col.key); }}
                        onDragLeave={() => setOverCol(null)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setOverCol(null);
                            const id = e.dataTransfer.getData("text/plain");
                            if (id) onMove(id, col.key);
                        }}
                        className={`min-h-64 rounded-xl border p-3 transition-colors ${overCol === col.key ? "border-indigo-300 bg-indigo-50" : "border-slate-200 bg-slate-100/70"}`}
                    >
                        <h3 className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-700">
                            {col.label}
                            <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">{items.length}</span>
                        </h3>
                        <div className="space-y-2">
                            {items.map((t) => (
                                <div
                                    key={t._id}
                                    draggable
                                    onDragStart={(e) => e.dataTransfer.setData("text/plain", t._id)}
                                    className="cursor-grab space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-colors hover:border-indigo-200 active:cursor-grabbing"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-sm font-medium text-slate-800">{t.title}</p>
                                        <Pill value={t.priority} />
                                    </div>
                                    <p className="text-xs text-slate-500">{t.projectId?.name} · Due {fmtDate(t.dueDate)}</p>
                                    <div className="flex justify-end gap-1">
                                        <button
                                            type="button"
                                            aria-label={`Edit ${t.title}`}
                                            onClick={() => onEdit(t)}
                                            className="rounded p-1 text-slate-500 transition-colors hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                        >
                                            <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            type="button"
                                            aria-label={`Delete ${t.title}`}
                                            onClick={() => onDelete(t)}
                                            className="rounded p-1 text-slate-500 transition-colors hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {items.length === 0 && <p className="py-6 text-center text-xs text-slate-500">Drop tasks here</p>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}