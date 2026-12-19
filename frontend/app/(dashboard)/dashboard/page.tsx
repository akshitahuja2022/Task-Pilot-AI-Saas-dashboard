"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, CheckSquare, Clock, FolderKanban, ListTodo } from "lucide-react";
import { dashboardService } from "@/services/dashboard.service";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProductivityChart } from "@/components/dashboard/ProductivityChart";
import { ProgressBar } from "@/components/ui-extra/ProgressBar";
import { Pill } from "@/components/ui-extra/Pill";
import { fmtDate, fmtDateTime } from "@/lib/format";
import type { Activity, DashboardOverview, Project, ProductivityPoint, Task } from "@/types";

interface DashboardData {
    overview: DashboardOverview;
    productivity: ProductivityPoint[];
    projects: Project[];
    tasks: Task[];
    activities: Activity[];
}

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="rounded-xl border bg-card p-5">
        <h2 className="mb-4 font-semibold">{title}</h2>
        {children}
    </section>
);

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        Promise.all([
            dashboardService.overview(),
            dashboardService.productivity(),
            dashboardService.recentProjects(),
            dashboardService.upcomingTasks(),
            dashboardService.activities(),
        ])
            .then(([overview, productivity, projects, tasks, activities]) =>
                setData({ overview, productivity, projects, tasks, activities })
            )
            .catch(() => setError(true));
    }, []);

    if (error) return <p className="p-6 text-red-500">Failed to load dashboard.</p>;
    if (!data) return <p className="p-6 text-muted-foreground">Loading dashboard…</p>;

    const { overview: o } = data;

    return (
        <div className="space-y-6 p-6">
            <h1 className="text-2xl font-semibold">Dashboard</h1>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard title="Total projects" value={o.totalProjects} icon={FolderKanban} tone="bg-indigo-100 text-indigo-600" />
                <StatCard title="Completed projects" value={o.completedProjects} icon={CheckCircle2} tone="bg-green-100 text-green-600" />
                <StatCard title="Total tasks" value={o.totalTasks} icon={ListTodo} tone="bg-blue-100 text-blue-600" />
                <StatCard title="Completed tasks" value={o.completedTasks} icon={CheckSquare} tone="bg-emerald-100 text-emerald-600" />
                <StatCard title="Pending tasks" value={o.pendingTasks} icon={Clock} tone="bg-amber-100 text-amber-600" />
                <StatCard title="Overdue tasks" value={o.overdueTasks} icon={AlertTriangle} tone="bg-red-100 text-red-600" />
            </div>

            <Panel title="Weekly productivity (tasks completed)">
                <ProductivityChart data={data.productivity} />
            </Panel>

            <div className="grid gap-6 lg:grid-cols-3">
                <Panel title="Recent projects">
                    {data.projects.length === 0 && <p className="text-sm text-muted-foreground">No projects yet.</p>}
                    <div className="space-y-4">
                        {data.projects.map((p) => (
                            <Link key={p._id} href={`/projects/${p._id}`} className="block space-y-1.5">
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium">{p.name}</span>
                                    <span className="text-muted-foreground">{p.progress}%</span>
                                </div>
                                <ProgressBar value={p.progress ?? 0} />
                            </Link>
                        ))}
                    </div>
                </Panel>

                <Panel title="Upcoming tasks">
                    {data.tasks.length === 0 && <p className="text-sm text-muted-foreground">Nothing due soon.</p>}
                    <ul className="space-y-3">
                        {data.tasks.map((t) => (
                            <li key={t._id} className="flex items-start justify-between gap-2 text-sm">
                                <div>
                                    <p className="font-medium">{t.title}</p>
                                    <p className="text-xs text-muted-foreground">{t.projectId?.name} · {fmtDate(t.dueDate)}</p>
                                </div>
                                <Pill value={t.priority} />
                            </li>
                        ))}
                    </ul>
                </Panel>

                <Panel title="Recent activity">
                    {data.activities.length === 0 && <p className="text-sm text-muted-foreground">No activity yet.</p>}
                    <ul className="space-y-3">
                        {data.activities.map((a) => (
                            <li key={a._id} className="text-sm">
                                <p>{a.message}</p>
                                <p className="text-xs text-muted-foreground">{fmtDateTime(a.createdAt)}</p>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </div>
    );
}