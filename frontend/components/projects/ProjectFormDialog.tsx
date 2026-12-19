"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
            <DialogContent className="max-h-[90vh] w-full max-w-2xl gap-6 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 scrollbar-none font-[family-name:var(--font-inter)] shadow-lg sm:p-6">
                <DialogHeader className="gap-2">
                    <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-800">
                        {project ? "Edit project" : "Create project"}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-500">
                        {project ? "Update your project details and timeline." : "Add a project to organize your work and track progress."}
                    </DialogDescription>
                </DialogHeader>
                <ProjectForm
                    project={project}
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

function ProjectForm({ project, onDone, onCancel }: { project?: Project | null; onDone: () => void; onCancel: () => void }) {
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
        <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2">
                <Label htmlFor="project-name" className="text-sm font-medium text-slate-700">Project name</Label>
                <Input
                    id="project-name"
                    placeholder="e.g. Website redesign"
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    required
                    className="h-11 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="project-description" className="text-sm font-medium text-slate-700">Description</Label>
                <Textarea
                    id="project-description"
                    placeholder="What is this project about?"
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    className="min-h-24 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="project-status" className="text-sm font-medium text-slate-700">Status</Label>
                <select
                    id="project-status"
                    value={form.status}
                    onChange={(e) => set("status", e.target.value as ProjectInput["status"])}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20"
                >
                    <option value="planning">Planning</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                </select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="project-start-date" className="text-sm font-medium text-slate-700">Start date</Label>
                    <Input
                        id="project-start-date"
                        type="date"
                        value={form.startDate}
                        onChange={(e) => set("startDate", e.target.value)}
                        className="h-11 border-slate-200 bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                        onClick={(e) => e.currentTarget.showPicker()}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="project-deadline" className="text-sm font-medium text-slate-700">Deadline</Label>
                    <Input
                        id="project-deadline"
                        type="date"
                        value={form.deadline}
                        onChange={(e) => set("deadline", e.target.value)}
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
                    {saving ? "Saving…" : project ? "Save changes" : "Create project"}
                </Button>
            </div>
        </form>
    );
}