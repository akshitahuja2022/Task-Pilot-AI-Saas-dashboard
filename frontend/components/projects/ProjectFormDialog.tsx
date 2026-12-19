"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { projectService, type ProjectInput } from "@/services/project.service";
import { errMsg } from "@/lib/format";
import type { Project } from "@/types";

const EMPTY: ProjectInput = { name: "", description: "", status: "planning", startDate: "", deadline: "" };

interface Props {
    open: boolean;
    onOpenChange: (o: boolean) => void;
    project?: Project | null;
    onSaved: () => void;
}

export function ProjectFormDialog({ open, onOpenChange, project, onSaved }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{project ? "Edit project" : "Create project"}</DialogTitle>
                </DialogHeader>
                <ProjectForm
                    project={project}
                    onDone={() => {
                        onSaved();
                        onOpenChange(false);
                    }}
                />
            </DialogContent>
        </Dialog>
    );
}

function ProjectForm({ project, onDone }: { project?: Project | null; onDone: () => void }) {
    const [form, setForm] = useState<ProjectInput>(() =>
        project
            ? {
                name: project.name,
                description: project.description ?? "",
                status: project.status,
                startDate: project.startDate?.slice(0, 10) ?? "",
                deadline: project.deadline?.slice(0, 10) ?? "",
            }
            : EMPTY
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const set = <K extends keyof ProjectInput>(k: K, v: ProjectInput[K]) =>
        setForm((f) => ({ ...f, [k]: v }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (project) await projectService.update(project._id, form);
            else await projectService.create(form);
            onDone();
        } catch (err) {
            setError(errMsg(err));
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-3">
            <Input placeholder="Project name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
            <Textarea placeholder="Description" value={form.description} onChange={(e) => set("description", e.target.value)} />
            <select
                value={form.status}
                onChange={(e) => set("status", e.target.value as ProjectInput["status"])}
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1 text-xs text-muted-foreground">Start date
                    <Input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
                </label>
                <label className="space-y-1 text-xs text-muted-foreground">Deadline
                    <Input type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} />
                </label>
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" disabled={saving} className="w-full">
                {saving ? "Saving…" : project ? "Save changes" : "Create project"}
            </Button>
        </form>
    );
}