"use client";
import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { Pill } from "@/components/ui-extra/Pill";
import { PaginationBar } from "@/components/ui-extra/PaginationBar";
import { useDebounce } from "@/hooks/useDebounce";
import { projectService } from "@/services/project.service";
import { taskService } from "@/services/task.service";
import { errMsg, fmtDate } from "@/lib/format";
import type { Pagination, Project, Task, TaskStatus } from "@/types";


export default function TasksPage() {
    const [view, setView] = useState<"kanban" | "list">("kanban");
    const [tasks, setTasks] = useState<Task[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [projectId, setProjectId] = useState("all");
    const [priority, setPriority] = useState("all");
    const [status, setStatus] = useState("all");
    const [dueFrom, setDueFrom] = useState("");
    const [dueTo, setDueTo] = useState("");
    const [sort, setSort] = useState("latest");
    const [page, setPage] = useState(1);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Task | null>(null);
    const debouncedSearch = useDebounce(search);
    const onFilter = (set: (v: string) => void) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            set(e.target.value);
            setPage(1);
        };

    useEffect(() => {
        projectService.list({ limit: 100 }).then((r) => setProjects(r.data));
    }, []);

    const load = useCallback(async () => {
        try {
            const res = await taskService.list({
                search: debouncedSearch,
                projectId: projectId === "all" ? undefined : projectId,
                priority, status, dueFrom, dueTo, sort,
                page: view === "list" ? page : 1,
                limit: view === "list" ? 10 : 100, // kanban needs the whole board
            });
            setTasks(res.data);
            setPagination(res.pagination);
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch, projectId, priority, status, dueFrom, dueTo, sort, page, view]);

    useEffect(() => { load(); }, [load]);

    const moveTask = async (id: string, newStatus: TaskStatus) => {
        const current = tasks.find((t) => t._id === id);
        if (!current || current.status === newStatus) return;
        const prev = tasks;
        setTasks((ts) => ts.map((t) => (t._id === id ? { ...t, status: newStatus } : t))); // optimistic
        try {
            await taskService.updateStatus(id, newStatus);
        } catch (e) {
            setTasks(prev);
            alert(errMsg(e));
        }
    };

    const remove = async (t: Task) => {
        if (!confirm(`Delete "${t.title}"?`)) return;
        try {
            await taskService.remove(t._id);
            load();
        } catch (e) {
            alert(errMsg(e));
        }
    };

    const openEdit = (t: Task) => { setEditing(t); setDialogOpen(true); };

    return (
        <div className="-m-4 min-h-full space-y-6 bg-slate-50 p-4 font-[family-name:var(--font-inter)] md:-m-6 md:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-800">Tasks</h1>
                    <p className="text-sm text-slate-500">Organize your work and keep projects moving.</p>
                </div>
                <Button
                    onClick={() => { setEditing(null); setDialogOpen(true); }}
                    className="h-10 bg-indigo-600 text-white hover:bg-indigo-700"
                >
                    <Plus className="mr-2 size-4" /> New task
                </Button>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
                <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        aria-label="Search tasks"
                        className="h-10 border-slate-200 bg-white pl-9 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                        placeholder="Search tasks…"
                        value={search}
                        onChange={onFilter(setSearch)}
                    />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:w-80">
                    <div className="relative">
                        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            aria-label="Due date from"
                            type="date"
                            className="h-10 border-slate-200 bg-white pl-9 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                            value={dueFrom}
                            onChange={onFilter(setDueFrom)}
                            onClick={(e) => e.currentTarget.showPicker()}
                        />
                    </div>
                    <div className="relative">
                        <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            aria-label="Due date to"
                            type="date"
                            className="h-10 border-slate-200 bg-white pl-9 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                            value={dueTo}
                            onChange={onFilter(setDueTo)}
                            onClick={(e) => e.currentTarget.showPicker()}
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 sm:flex sm:w-auto">
                    {(["kanban", "list"] as const).map((v) => (
                        <button
                            key={v}
                            type="button"
                            onClick={() => setView(v)}
                            aria-pressed={view === v}
                            className={`rounded-md px-3 py-1.5 text-sm capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 ${view === v
                                    ? "bg-white font-medium text-indigo-700 shadow-sm"
                                    : "text-slate-600 hover:text-slate-900"
                                }`}
                        >
                            {v}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                    Loading tasks…
                </div>
            ) : view === "kanban" ? (
                <KanbanBoard tasks={tasks} onMove={moveTask} onEdit={openEdit} onDelete={remove} />
            ) : tasks.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <p className="font-medium text-slate-800">No tasks found</p>
                    <p className="mt-1 text-sm text-slate-500">Try changing your search or create a new task.</p>
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <table className="w-full min-w-[680px] text-sm">
                            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Title</th><th className="px-4 py-3 font-medium">Project</th><th className="px-4 py-3 font-medium">Priority</th>
                                    <th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Due</th><th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {tasks.map((t) => (
                                    <tr key={t._id} className="text-slate-600 transition-colors hover:bg-slate-50">
                                        <td className="px-4 py-3 font-medium text-slate-800">{t.title}</td>
                                        <td className="px-4 py-3">{t.projectId?.name}</td>
                                        <td className="px-4 py-3"><Pill value={t.priority} /></td>
                                        <td className="px-4 py-3"><Pill value={t.status} /></td>
                                        <td className="px-4 py-3">{fmtDate(t.dueDate)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Button variant="ghost" size="icon" aria-label={`Edit ${t.title}`} onClick={() => openEdit(t)}><Pencil className="size-4" /></Button>
                                            <Button variant="ghost" size="icon" aria-label={`Delete ${t.title}`} onClick={() => remove(t)}><Trash2 className="size-4 text-red-500" /></Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {pagination && <PaginationBar p={pagination} onPage={setPage} />}
                </>
            )}

            <TaskFormDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editing} onSaved={load} />
        </div>
    );
}