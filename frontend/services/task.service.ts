import { api, qs } from "@/lib/api";
import type { Paginated, Task, TaskPriority, TaskStatus } from "@/types";

export interface TaskInput {
  title: string; description: string; projectId: string;
  priority: TaskPriority; status: TaskStatus; dueDate: string;
}

export const taskService = {
  list: (params: Record<string, unknown> = {}) =>
    api<Paginated<Task>>(`/tasks${qs(params)}`),

  create: (body: TaskInput) =>
    api<{ data: Task }>("/tasks", { method: "POST", body: JSON.stringify(body) }).then((r) => r.data),

  update: (id: string, body: Partial<TaskInput>) =>
    api<{ data: Task }>(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(body) }).then((r) => r.data),

  updateStatus: (id: string, status: TaskStatus) =>
    api<{ data: Task }>(`/tasks/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }).then((r) => r.data),

  remove: (id: string) =>
    api<{ message: string }>(`/tasks/${id}`, { method: "DELETE" }),
};