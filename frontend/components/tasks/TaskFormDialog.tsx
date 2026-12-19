"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { projectService } from "@/services/project.service";
import { taskService, type TaskInput } from "@/services/task.service";
import { errMsg } from "@/lib/format";
import type { Project, Task } from "@/types";

const EMPTY: TaskInput = { title: "", description: "", projectId: "", priority: "medium", status: "todo", dueDate: "" };
const selectCls = "h-9 w-full rounded-md border bg-background px-3 text-sm";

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
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{task ? "Edit task" : "Create task"}</DialogTitle>
                </DialogHeader>
                <TaskForm
                    task={task}
                    defaultProjectId={defaultProjectId}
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
}: {
    task?: Task | null;
    defaultProjectId?: string;
    onDone: () => void;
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
        <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Task title" value={form.title} onChange={(e) => set("title", e.target.value)} required />
            <Textarea placeholder="Description" value={form.description} onChange={(e) => set("description", e.target.value)} />
            <select className={selectCls} value={form.projectId} onChange={(e) => set("projectId", e.target.value)} required>
                <option value="" disabled>Select project</option>
                {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-3">
                <select className={selectCls} value={form.priority} onChange={(e) => set("priority", e.target.value as TaskInput["priority"])}>
                    <option value="low">Low priority</option>
                    <option value="medium">Medium priority</option>
                    <option value="high">High priority</option>
                </select>
                <select className={selectCls} value={form.status} onChange={(e) => set("status", e.target.value as TaskInput["status"])}>
                    <option value="todo">To do</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                </select>
            </div>
            <label className="block space-y-1 text-xs text-muted-foreground">Due date
                <Input type="date" value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} required />
            </label>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" disabled={saving} className="w-full">
                {saving ? "Saving…" : task ? "Save changes" : "Create task"}
            </Button>
        </form>
    );
}