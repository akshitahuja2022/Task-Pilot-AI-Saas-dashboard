"use client";
import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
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

const selectCls = "h-9 rounded-md border bg-background px-3 text-sm";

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
    // useEffect(() => { setPage(1); }, [debouncedSearch, projectId, priority, status, dueFrom, dueTo, sort, view]);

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
        <div className="space-y-5 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Tasks</h1>
                <div className="flex gap-2">
                    <div className="flex rounded-md border">
                        {(["kanban", "list"] as const).map((v) => (
                            <button
                                key={v}
                                onClick={() => setView(v)}
                                className={`px-3 py-1.5 text-sm capitalize ${view === v ? "bg-primary text-primary-foreground" : ""}`}
                            >
                                {v}
                            </button>
                        ))}
                    </div>
                    <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
                        <Plus className="mr-1 h-4 w-4" /> New task
                    </Button>
                </div>
            </div>

            <div className="flex flex-wrap gap-3">
                <Input className="max-w-56" placeholder="Search tasks…" value={search} onChange={onFilter(setSearch)} />
                <select className={selectCls} value={projectId} onChange={onFilter(setProjectId)}></select>
                <select className={selectCls} value={priority} onChange={onFilter(setPriority)}></select>
                <select className={selectCls} value={status} onChange={onFilter(setStatus)}></select>
                <Input type="date" className="w-40" value={dueFrom} onChange={onFilter(setDueFrom)} title="Due from" />
                <Input type="date" className="w-40" value={dueTo} onChange={onFilter(setDueTo)} title="Due to" />
                <select className={selectCls} value={sort} onChange={onFilter(setSort)}></select>
            </div>

            {loading ? (
                <p className="text-muted-foreground">Loading…</p>
            ) : view === "kanban" ? (
                <KanbanBoard tasks={tasks} onMove={moveTask} onEdit={openEdit} onDelete={remove} />
            ) : tasks.length === 0 ? (
                <p className="text-muted-foreground">No tasks found.</p>
            ) : (
                <>
                    <div className="overflow-x-auto rounded-xl border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="p-3">Title</th><th className="p-3">Project</th><th className="p-3">Priority</th>
                                    <th className="p-3">Status</th><th className="p-3">Due</th><th className="p-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {tasks.map((t) => (
                                    <tr key={t._id}>
                                        <td className="p-3 font-medium">{t.title}</td>
                                        <td className="p-3">{t.projectId?.name}</td>
                                        <td className="p-3"><Pill value={t.priority} /></td>
                                        <td className="p-3"><Pill value={t.status} /></td>
                                        <td className="p-3">{fmtDate(t.dueDate)}</td>
                                        <td className="p-3 text-right">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => remove(t)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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