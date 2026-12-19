"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { projectService } from "@/services/project.service";
import { taskService, type TaskInput } from "@/services/task.service";
import { errMsg } from "@/lib/format";
import type { Project, Task } from "@/types";

const EMPTY: TaskInput = { title: "", description: "", projectId: "", priority: "medium", status: "todo", dueDate: "" };

interface Props {
    open: boolean;
    onOpenChange: (o: boolean) => void;
    task?: Task | null;
    defaultProjectId?: string;
    onSaved: () => void;
}

export function TaskFormDialog({ open, onOpenChange, task, defaultProjectId, onSaved }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] w-full max-w-2xl gap-6 overflow-y-auto scrollbar-none rounded-2xl border border-slate-200 bg-white p-6 font-[family-name:var(--font-inter)] shadow-lg sm:p-6">
                <DialogHeader className="gap-2">
                    <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-800">
                        {task ? "Edit task" : "Create task"}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-500">
                        {task ? "Update the task details, status, and deadline." : "Add a task and keep your project moving forward."}
                    </DialogDescription>
                </DialogHeader>
                <TaskForm
                    task={task}
                    defaultProjectId={defaultProjectId}
                    onCancel={() => onOpenChange(false)}
                    onDone={() => {
                        onSaved();
                        onOpenChange(false);
                    }}
                />
            </DialogContent>
        </Dialog>
    );
}

function TaskForm({
    task,
    defaultProjectId,
    onDone,
    onCancel,
}: {
    task?: Task | null;
    defaultProjectId?: string;
    onDone: () => void;
    onCancel: () => void;
}) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [form, setForm] = useState<TaskInput>(() =>
        task
            ? {
                title: task.title,
                description: task.description ?? "",
                projectId: task.projectId._id,
                priority: task.priority,
                status: task.status,
                dueDate: task.dueDate.slice(0, 10),
            }
            : { ...EMPTY, projectId: defaultProjectId ?? "" }
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        projectService.list({ limit: 100, sort: "latest" }).then((r) => setProjects(r.data));
    }, []);

    const set = <K extends keyof TaskInput>(k: K, v: TaskInput[K]) =>
        setForm((f) => ({ ...f, [k]: v }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (task) await taskService.update(task._id, form);
            else await taskService.create(form);
            onDone();
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="task-title" className="text-sm font-medium text-slate-700">Task title</Label>
                    <Input
                        id="task-title"
                        placeholder="e.g. Prepare project brief"
                        value={form.title}
                        onChange={(e) => set("title", e.target.value)}
                        required
                        className="h-11 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                    />
                </div>
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="task-description" className="text-sm font-medium text-slate-700">Description</Label>
                    <Textarea
                        id="task-description"
                        placeholder="Add details about this task"
                        value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        className="min-h-24 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                    />
                </div>
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="task-project" className="text-sm font-medium text-slate-700">Project</Label>
                    <select
                        id="task-project"
                        value={form.projectId}
                        onChange={(e) => set("projectId", e.target.value)}
                        required
                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20"
                    >
                        <option value="" disabled>Select a project</option>
                        {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="task-priority" className="text-sm font-medium text-slate-700">Priority</Label>
                    <select
                        id="task-priority"
                        value={form.priority}
                        onChange={(e) => set("priority", e.target.value as TaskInput["priority"])}
                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20"
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="task-status" className="text-sm font-medium text-slate-700">Status</Label>
                    <select
                        id="task-status"
                        value={form.status}
                        onChange={(e) => set("status", e.target.value as TaskInput["status"])}
                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20"
                    >
                        <option value="todo">To do</option>
                        <option value="in-progress">In progress</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="task-due-date" className="text-sm font-medium text-slate-700">Due date</Label>
                    <Input
                        id="task-due-date"
                        type="date"
                        value={form.dueDate}
                        onChange={(e) => set("dueDate", e.target.value)}
                        required
                        className="h-11 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                        onClick={(e) => e.currentTarget.showPicker()}
                    />
                </div>
            </div>
            {error && (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}
            <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <Button type="button" variant="outline" disabled={saving} onClick={onCancel} className="h-10 border-slate-200">
                    Cancel
                </Button>
                <Button type="submit" disabled={saving} className="h-10 bg-indigo-600 text-white hover:bg-indigo-700">
                    {saving ? "Saving…" : task ? "Save changes" : "Create task"}
                </Button>
            </div>
        </form>
    );
}