"use server";

import { createClient } from "@/utils/supabase/server";

export async function createSubTask(taskId: string, name: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { data, error } = await supabase
    .from("sub_tasks")
    .insert([{ task_id: taskId, name }])
    .select()
    .single();

  if (error) return { error: error.message };
  return { data };
}

export async function updateSubTask(id: string, updates: any) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { data, error } = await supabase
    .from("sub_tasks")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return { error: error.message };
  return { data };
}

export async function deleteSubTask(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { error } = await supabase.from("sub_tasks").delete().eq("id", id);

  if (error) return { error: error.message };
  return { success: true };
}
