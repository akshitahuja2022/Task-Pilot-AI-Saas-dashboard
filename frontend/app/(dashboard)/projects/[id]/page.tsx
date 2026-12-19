"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProjectFormDialog } from "@/components/projects/ProjectFormDialog";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { Pill } from "@/components/ui-extra/Pill";
import { ProgressBar } from "@/components/ui-extra/ProgressBar";
import { projectService } from "@/services/project.service";
import { fmtDate } from "@/lib/format";
import type { ProjectDetails } from "@/types";

export default function ProjectDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [project, setProject] = useState<ProjectDetails | null>(null);
    const [notFound, setNotFound] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [taskOpen, setTaskOpen] = useState(false);

    const load = useCallback(() => {
        projectService.get(id).then(setProject).catch(() => setNotFound(true));
    }, [id]);
    useEffect(() => { load(); }, [load]);

    const remove = async () => {
        if (!confirm("Delete this project and all its tasks?")) return;
        await projectService.remove(id);
        router.push("/projects");
    };

    if (notFound) return <p className="p-6 text-red-500">Project not found.</p>;
    if (!project) return <p className="p-6 text-muted-foreground">Loading…</p>;

    return (
        <div className="space-y-6 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-semibold">{project.name}</h1>
                        <Pill value={project.status} />
                    </div>
                    <p className="mt-1 text-muted-foreground">{project.description || "No description"}</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setEditOpen(true)}>Edit</Button>
                    <Button variant="destructive" onClick={remove}>Delete</Button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
                {[
                    ["Start date", fmtDate(project.startDate)],
                    ["Deadline", fmtDate(project.deadline)],
                    ["Total tasks", project.totalTasks],
                    ["Completed", project.completedTasks],
                ].map(([label, value]) => (
                    <div key={label as string} className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">{label}</p>
                        <p className="text-lg font-semibold">{value}</p>
                    </div>
                ))}
            </div>

            <div className="space-y-2 rounded-xl border bg-card p-5">
                <div className="flex justify-between text-sm"><span>Progress</span><span>{project.progress}%</span></div>
                <ProgressBar value={project.progress ?? 0} />
            </div>

            <section className="rounded-xl border bg-card p-5">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-semibold">Tasks</h2>
                    <Button size="sm" onClick={() => setTaskOpen(true)}>Add task</Button>
                </div>
                {project.tasks.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No tasks in this project yet.</p>
                ) : (
                    <ul className="divide-y">
                        {project.tasks.map((t) => (
                            <li key={t._id} className="flex items-center justify-between py-3 text-sm">
                                <div>
                                    <p className="font-medium">{t.title}</p>
                                    <p className="text-xs text-muted-foreground">Due {fmtDate(t.dueDate)}</p>
                                </div>
                                <div className="flex gap-2"><Pill value={t.priority} /><Pill value={t.status} /></div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <ProjectFormDialog open={editOpen} onOpenChange={setEditOpen} project={project} onSaved={load} />
            <TaskFormDialog open={taskOpen} onOpenChange={setTaskOpen} defaultProjectId={project._id} onSaved={load} />
        </div>
    );
}