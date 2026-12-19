export type User = { id: string; name: string; email: string; role: "user" | "admin" };

export type ProjectStatus = "planning" | "active" | "completed";
export type TaskStatus = "todo" | "in-progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";

export interface Project {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate?: string;
  deadline?: string;
  createdAt: string;
  totalTasks?: number;
  completedTasks?: number;
  progress?: number;
}
export type ProjectDetails = Project & { tasks: Task[] };

export interface Task {
  _id: string;
  title: string;
  description: string;
  projectId: { _id: string; name: string };
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
}

export interface Pagination { total: number; page: number; limit: number; totalPages: number }
export interface Paginated<T> { data: T[]; pagination: Pagination }

export interface DashboardOverview {
  totalProjects: number; completedProjects: number;
  totalTasks: number; completedTasks: number; pendingTasks: number; overdueTasks: number;
}
export interface ProductivityPoint { date: string; day: string; completed: number }
export interface Activity { _id: string; action: string; message: string; createdAt: string }