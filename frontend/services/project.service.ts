import { api, qs } from "@/lib/api";
import type { Paginated, Project, ProjectDetails, ProjectStatus } from "@/types";

export interface ProjectInput {
  name: string; description: string; status: ProjectStatus; startDate: string; deadline: string;
}

export const projectService = {
  list: (params: Record<string, unknown> = {}) =>
    api<Paginated<Project>>(`/projects${qs(params)}`),

  get: (id: string) =>
    api<{ data: ProjectDetails }>(`/projects/${id}`).then((r) => r.data),

  create: (body: ProjectInput) =>
    api<{ data: Project }>("/projects", { method: "POST", body: JSON.stringify(body) }).then((r) => r.data),

  update: (id: string, body: Partial<ProjectInput>) =>
    api<{ data: Project }>(`/projects/${id}`, { method: "PATCH", body: JSON.stringify(body) }).then((r) => r.data),

  remove: (id: string) =>
    api<{ message: string }>(`/projects/${id}`, { method: "DELETE" }),
};