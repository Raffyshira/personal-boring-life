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
  project_id: z.uuid().optional().nullable(),
  status: taskStatusSchema.default("todo"),
  priority: taskPrioritySchema.default("normal"),
  start_date: z.string().optional().nullable(),
  due_date: z.string().optional().nullable(),
  all_day: z.boolean().optional().default(false),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  link: z.string().optional().nullable(),
  is_priority: z.boolean().optional().default(false),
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

export type SubTask = {
  id: string;
  task_id: string;
  name: string;
  is_completed: boolean;
  position: number;
  created_at: string;
};

export type Label = {
  id: string;
  user_id: string;
  name: string;
  color: string;
  created_at: string;
};

export type TaskWithRelations = Task & {
  sub_tasks?: SubTask[];
  task_labels?: { labels: Label }[];
  task_assignees?: {
    user_id: string;
    assigned_at: string;
    profiles: { id: string; username: string | null; email: string | null };
  }[];
};
