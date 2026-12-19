"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
        <div className="space-y-5 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Projects</h1>
                <Button onClick={() => { setEditing(null); setDialogOpen(true); }}>
                    <Plus className="mr-1 h-4 w-4" /> New project
                </Button>
            </div>

            <div className="flex flex-wrap gap-3">
                <Input className="max-w-xs" placeholder="Search projects…" value={search} onChange={onFilter(setSearch)} />
                <select value={status} onChange={onFilter(setStatus)} className="h-9 rounded-md border bg-background px-3 text-sm">
                    <option value="all">All statuses</option>
                    <option value="planning">Planning</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                </select>
                <select value={sort} onChange={onFilter(setSort)} className="h-9 rounded-md border bg-background px-3 text-sm">
                    <option value="latest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="deadline">Nearest deadline</option>
                    <option value="-deadline">Farthest deadline</option>
                </select>
            </div>

            {loadError && <p className="text-sm text-red-500">{loadError}</p>}

            {loading ? (
                <p className="text-muted-foreground">Loading…</p>
            ) : projects.length === 0 ? (
                <p className="text-muted-foreground">No projects found.</p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {projects.map((p) => (
                        <div key={p._id} className="space-y-3 rounded-xl border bg-card p-5">
                            <div className="flex items-start justify-between gap-2">
                                <Link href={`/projects/${p._id}`} className="font-semibold hover:underline">{p.name}</Link>
                                <Pill value={p.status} />
                            </div>
                            <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{p.description || "No description"}</p>
                            <ProgressBar value={p.progress ?? 0} />
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>{p.completedTasks}/{p.totalTasks} tasks · {p.progress}%</span>
                                <span>Due {fmtDate(p.deadline)}</span>
                            </div>
                            <div className="flex justify-end gap-1">
                                <Button variant="ghost" size="icon" onClick={() => { setEditing(p); setDialogOpen(true); }}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => remove(p)}>
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {pagination && <PaginationBar p={pagination} onPage={setPage} />}

            <ProjectFormDialog open={dialogOpen} onOpenChange={setDialogOpen} project={editing} onSaved={reload} />
        </div>
    );
}