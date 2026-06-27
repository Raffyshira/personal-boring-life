"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { JobApplicationInput, jobApplicationSchema, JobTaskInput, jobTaskSchema } from "@/types/job-tracker";

export async function getJobApplications() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data, error } = await supabase
    .from("job_applications")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Error fetching job applications:", error);
    throw new Error("Failed to fetch job applications");
  }

  return data;
}

export async function createJobApplication(input: JobApplicationInput) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  const validatedData = jobApplicationSchema.parse(input);

  const { data, error } = await supabase
    .from("job_applications")
    .insert({
      ...validatedData,
      user_id: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating job application:", error);
    throw new Error("Failed to create job application");
  }

  revalidatePath("/dashboard/job-tracker");
  return data;
}

export async function updateJobApplication(id: string, input: Partial<JobApplicationInput>) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  // If status is being updated, we might not have all fields to pass full schema validation
  // We'll partially validate if it's a partial update
  const validatedData = jobApplicationSchema.partial().parse(input);

  const { data, error } = await supabase
    .from("job_applications")
    .update(validatedData)
    .eq("id", id)
    .eq("user_id", user.id) // Extra safety
    .select()
    .single();

  if (error) {
    console.error("Error updating job application:", error);
    throw new Error("Failed to update job application");
  }

  revalidatePath("/dashboard/job-tracker");
  return data;
}

export async function deleteJobApplication(id: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  const { error } = await supabase
    .from("job_applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error deleting job application:", error);
    throw new Error("Failed to delete job application");
  }

  revalidatePath("/dashboard/job-tracker");
}

// --- TASKS ---

export async function getJobTasks(jobId: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  // Row Level Security ensures we only get tasks for jobs we own
  const { data, error } = await supabase
    .from("job_tasks")
    .select("*")
    .eq("job_id", jobId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching job tasks:", error);
    throw new Error("Failed to fetch job tasks");
  }

  return data;
}

export async function createJobTask(jobId: string, input: JobTaskInput) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  const validatedData = jobTaskSchema.parse(input);

  const { data, error } = await supabase
    .from("job_tasks")
    .insert({
      ...validatedData,
      job_id: jobId,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating job task:", error);
    throw new Error("Failed to create job task");
  }

  revalidatePath("/dashboard/job-tracker");
  return data;
}

export async function updateJobTask(id: string, input: Partial<JobTaskInput>) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  const validatedData = jobTaskSchema.partial().parse(input);

  const { data, error } = await supabase
    .from("job_tasks")
    .update(validatedData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating job task:", error);
    throw new Error("Failed to update job task");
  }

  revalidatePath("/dashboard/job-tracker");
  return data;
}

export async function deleteJobTask(id: string) {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("Unauthorized");
  }

  const { error } = await supabase
    .from("job_tasks")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting job task:", error);
    throw new Error("Failed to delete job task");
  }

  revalidatePath("/dashboard/job-tracker");
}
