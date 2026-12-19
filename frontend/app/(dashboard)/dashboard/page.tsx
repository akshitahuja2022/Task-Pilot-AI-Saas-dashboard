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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold text-slate-800">{title}</h2>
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

    if (error) {
        return (
            <div className="-m-4 min-h-full bg-slate-50 p-4 font-[family-name:var(--font-inter)] md:-m-6 md:p-6">
                <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-700 shadow-sm">
                    Failed to load dashboard.
                </p>
            </div>
        );
    }
    if (!data) {
        return (
            <div className="-m-4 min-h-full bg-slate-50 p-4 font-[family-name:var(--font-inter)] md:-m-6 md:p-6">
                <div role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                    Loading dashboard…
                </div>
            </div>
        );
    }

    const { overview: o } = data;

    return (
        <div className="-m-4 min-h-full space-y-6 bg-slate-50 p-4 font-[family-name:var(--font-inter)] md:-m-6 md:p-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight text-slate-800">Dashboard</h1>
                <p className="text-sm text-slate-500">A clear overview of your projects and tasks.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard title="Total projects" value={o.totalProjects} icon={FolderKanban} tone="bg-indigo-50 text-indigo-600" />
                <StatCard title="Completed projects" value={o.completedProjects} icon={CheckCircle2} tone="bg-indigo-50 text-indigo-600" />
                <StatCard title="Total tasks" value={o.totalTasks} icon={ListTodo} tone="bg-indigo-50 text-indigo-600" />
                <StatCard title="Completed tasks" value={o.completedTasks} icon={CheckSquare} tone="bg-indigo-50 text-indigo-600" />
                <StatCard title="Pending tasks" value={o.pendingTasks} icon={Clock} tone="bg-indigo-50 text-indigo-600" />
                <StatCard title="Overdue tasks" value={o.overdueTasks} icon={AlertTriangle} tone="bg-rose-50 text-rose-600" />
            </div>

            <Panel title="Weekly productivity (tasks completed)">
                <ProductivityChart data={data.productivity} />
            </Panel>

            <div className="grid gap-6 lg:grid-cols-3">
                <Panel title="Recent projects">
                    {data.projects.length === 0 && <p className="text-sm text-slate-500">No projects yet.</p>}
                    <div className="space-y-4">
                        {data.projects.map((p) => (
                            <Link
                                key={p._id}
                                href={`/projects/${p._id}`}
                                className="block space-y-1.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="font-medium text-slate-700 transition-colors hover:text-indigo-700">{p.name}</span>
                                    <span className="shrink-0 text-slate-500">{p.progress}%</span>
                                </div>
                                <ProgressBar value={p.progress ?? 0} />
                            </Link>
                        ))}
                    </div>
                </Panel>

                <Panel title="Upcoming tasks">
                    {data.tasks.length === 0 && <p className="text-sm text-slate-500">Nothing due soon.</p>}
                    <ul className="divide-y divide-slate-100">
                        {data.tasks.map((t) => (
                            <li key={t._id} className="flex items-start justify-between gap-2 py-3 text-sm first:pt-0 last:pb-0">
                                <div>
                                    <p className="font-medium text-slate-800">{t.title}</p>
                                    <p className="mt-1 text-xs text-slate-500">{t.projectId?.name} · {fmtDate(t.dueDate)}</p>
                                </div>
                                <Pill value={t.priority} />
                            </li>
                        ))}
                    </ul>
                </Panel>

                <Panel title="Recent activity">
                    {data.activities.length === 0 && <p className="text-sm text-slate-500">No activity yet.</p>}
                    <ul className="divide-y divide-slate-100">
                        {data.activities.map((a) => (
                            <li key={a._id} className="py-3 text-sm first:pt-0 last:pb-0">
                                <p className="text-slate-700">{a.message}</p>
                                <p className="mt-1 text-xs text-slate-500">{fmtDateTime(a.createdAt)}</p>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </div>
    );
}