import { z } from "zod";

export const jobApplicationSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  job_title: z.string().min(1, "Job title is required"),
  job_url: z.url("Must be a valid URL").optional().or(z.literal("")),
  work_type: z.enum(["Remote", "Hybrid", "On-site"]).optional(),
  employment_type: z
    .enum(["Full-time", "Part-time", "Contract", "Internship", "Freelance"])
    .optional(),
  location: z.string().optional(),
  status: z.enum([
    "Saved",
    "Applied",
    "Interviewing",
    "Offered",
    "Accepted",
    "Rejected",
  ]),
  applied_date: z.string().optional().nullable(),
  interview_date: z.string().optional().nullable(),
  offer_deadline: z.string().optional().nullable(),
  salary: z.string().optional(),
  notes: z.string().optional(),
});

export type JobApplicationInput = z.infer<typeof jobApplicationSchema>;

export type JobApplication = JobApplicationInput & {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
};

export const jobTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  is_completed: z.boolean().default(false),
  due_date: z.string().optional().nullable(),
});

export type JobTaskInput = z.infer<typeof jobTaskSchema>;

export type JobTask = JobTaskInput & {
  id: string;
  job_id: string;
  created_at: string;
  updated_at: string;
};
