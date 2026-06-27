import { z } from "zod";

export const taskStatusSchema = z.enum([
  "todo",
  "in_progress",
  "upcoming",
  "completed",
]);

export const taskPrioritySchema = z.enum(["low", "normal", "high"]);

export const taskSchema = z.object({
  name: z.string().min(1, "Task name is required"),
  description: z.string().optional().nullable(),
  project_id: z.string().uuid().optional().nullable(),
  status: taskStatusSchema.default("todo"),
  priority: taskPrioritySchema.default("normal"),
  due_date: z.string().optional().nullable(),
});

export type TaskInput = z.infer<typeof taskSchema>;

export type Task = TaskInput & {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
});

export type ProjectInput = z.infer<typeof projectSchema>;

export type Project = ProjectInput & {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
};
