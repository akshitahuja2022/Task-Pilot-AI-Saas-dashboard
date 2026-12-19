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
                        className={`min-h-64 rounded-xl border p-3 transition-colors ${overCol === col.key ? "bg-primary/5 border-primary" : "bg-muted/40"}`}
                    >
                        <h3 className="mb-3 flex items-center justify-between text-sm font-semibold">
                            {col.label}
                            <span className="rounded-full bg-background px-2 text-xs">{items.length}</span>
                        </h3>
                        <div className="space-y-2">
                            {items.map((t) => (
                                <div
                                    key={t._id}
                                    draggable
                                    onDragStart={(e) => e.dataTransfer.setData("text/plain", t._id)}
                                    className="cursor-grab space-y-2 rounded-lg border bg-card p-3 active:cursor-grabbing"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-sm font-medium">{t.title}</p>
                                        <Pill value={t.priority} />
                                    </div>
                                    <p className="text-xs text-muted-foreground">{t.projectId?.name} · Due {fmtDate(t.dueDate)}</p>
                                    <div className="flex justify-end gap-1">
                                        <button onClick={() => onEdit(t)} className="p-1 hover:text-primary"><Pencil className="h-3.5 w-3.5" /></button>
                                        <button onClick={() => onDelete(t)} className="p-1 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                                    </div>
                                </div>
                            ))}
                            {items.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">Drop tasks here</p>}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}