import { z } from "zod";

const optionalDate = z.preprocess(
  (v) => (v === "" || v == null ? undefined : v),
  z.coerce.date().optional(),
);

export const createProjectSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(["planning", "active", "completed"]).optional(),
  startDate: optionalDate,
  deadline: optionalDate,
});
export const updateProjectSchema = createProjectSchema.partial();

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  description: z.string().trim().max(2000).optional(),
  projectId: z.string().min(1, "Project is required"),
  priority: z.enum(["low", "medium", "high"]).optional(),
  status: z.enum(["todo", "in-progress", "completed"]).optional(),
  dueDate: z.coerce.date(),
});
export const updateTaskSchema = createTaskSchema.partial();
export const taskStatusSchema = z.object({
  status: z.enum(["todo", "in-progress", "completed"]),
});
