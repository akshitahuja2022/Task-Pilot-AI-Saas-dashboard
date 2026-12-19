"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProjectFormDialog } from "@/components/projects/ProjectFormDialog";
import { Pill } from "@/components/ui-extra/Pill";
import { ProgressBar } from "@/components/ui-extra/ProgressBar";
import { PaginationBar } from "@/components/ui-extra/PaginationBar";
import { useDebounce } from "@/hooks/useDebounce";
import { projectService } from "@/services/project.service";
import { errMsg, fmtDate } from "@/lib/format";
import type { Pagination, Project } from "@/types";

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [sort, setSort] = useState("latest");
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<Project | null>(null);
    const debouncedSearch = useDebounce(search);

    const reload = () => setReloadKey((k) => k + 1);

    // reset to page 1 in the handler, not in an effect
    const onFilter = (set: (v: string) => void) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
            set(e.target.value);
            setPage(1);
        };

    useEffect(() => {
        let cancelled = false;
        projectService
            .list({ search: debouncedSearch, status, sort, page, limit: 9 })
            .then((res) => {
                if (cancelled) return;
                setProjects(res.data);
                setPagination(res.pagination);
                setLoadError("");
            })
            .catch((e) => {
                if (cancelled) return;
                setLoadError(`${(e as { status?: number }).status ?? ""} ${errMsg(e)}`);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [debouncedSearch, status, sort, page, reloadKey]);

    const remove = async (p: Project) => {
        if (!confirm(`Delete "${p.name}" and all its tasks?`)) return;
        try {
            await projectService.remove(p._id);
            reload();
        } catch (e) {
            alert(errMsg(e));
        }
    };

    return (
        <div className="-m-4 min-h-full space-y-6 bg-slate-50 p-4 font-[family-name:var(--font-inter)] md:-m-6 md:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-slate-800">Projects</h1>
                    <p className="text-sm text-slate-500">Plan, track, and manage your work in one place.</p>
                </div>
                <Button
                    onClick={() => { setEditing(null); setDialogOpen(true); }}
                    className="h-10 bg-indigo-600 text-white hover:bg-indigo-700"
                >
                    <Plus className="mr-2 size-4" /> New project
                </Button>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-center">
                <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        aria-label="Search projects"
                        className="h-10 border-slate-200 bg-white pl-9 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
                        placeholder="Search projects…"
                        value={search}
                        onChange={onFilter(setSearch)}
                    />
                </div>
                <div className="grid gap-3 sm:grid-cols-2 md:w-[26rem]">
                    <select
                        aria-label="Filter by status"
                        value={status}
                        onChange={onFilter(setStatus)}
                        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20"
                    >
                        <option value="all">All statuses</option>
                        <option value="planning">Planning</option>
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                    </select>
                    <select
                        aria-label="Sort projects"
                        value={sort}
                        onChange={onFilter(setSort)}
                        className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20"
                    >
                        <option value="latest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="deadline">Nearest deadline</option>
                        <option value="-deadline">Farthest deadline</option>
                    </select>
                </div>
            </div>

            {loadError && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {loadError}
                </p>
            )}

            {loading ? (
                <div role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                    Loading projects…
                </div>
            ) : projects.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <p className="font-medium text-slate-800">No projects found</p>
                    <p className="mt-1 text-sm text-slate-500">Try changing your filters or create a new project.</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {projects.map((p) => (
                        <article key={p._id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-200">
                            <div className="flex items-start justify-between gap-2">
                                <Link
                                    href={`/projects/${p._id}`}
                                    className="font-semibold text-slate-800 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                                >
                                    {p.name}
                                </Link>
                                <Pill value={p.status} />
                            </div>
                            <p className="line-clamp-2 min-h-10 text-sm text-slate-500">{p.description || "No description"}</p>
                            <ProgressBar value={p.progress ?? 0} />
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                                <span>{p.completedTasks}/{p.totalTasks} tasks · {p.progress}%</span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarDays className="size-3.5" />
                                    Due {fmtDate(p.deadline)}
                                </span>
                            </div>
                            <div className="mt-auto flex justify-end gap-1 border-t border-slate-100 pt-3">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Edit ${p.name}`}
                                    onClick={() => { setEditing(p); setDialogOpen(true); }}
                                    className="text-slate-500 hover:text-indigo-600"
                                >
                                    <Pencil className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Delete ${p.name}`}
                                    onClick={() => remove(p)}
                                    className="text-slate-500 hover:text-red-600"
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {pagination && <PaginationBar p={pagination} onPage={setPage} />}

            <ProjectFormDialog open={dialogOpen} onOpenChange={setDialogOpen} project={editing} onSaved={reload} />
        </div>
    );
}