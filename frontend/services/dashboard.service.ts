import { api } from "@/lib/api";
import type { Activity, DashboardOverview, Project, ProductivityPoint, Task } from "@/types";

const get = <T,>(path: string) => api<{ data: T }>(`/dashboard/${path}`).then((r) => r.data);

export const dashboardService = {
  overview: () => get<DashboardOverview>("overview"),
  productivity: () => get<ProductivityPoint[]>("productivity"),
  recentProjects: () => get<Project[]>("recent-projects"),
  upcomingTasks: () => get<Task[]>("upcoming-tasks"),
  activities: () => get<Activity[]>("activities"),
};