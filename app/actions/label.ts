"use server";

import { createClient } from "@/utils/supabase/server";

export async function getLabels() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { data, error } = await supabase
    .from("labels")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };
  return { data };
}

export async function createLabel(name: string, color: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { data, error } = await supabase
    .from("labels")
    .insert([{ user_id: user.id, name, color }])
    .select()
    .single();

  if (error) return { error: error.message };
  return { data };
}

export async function deleteLabel(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { error } = await supabase
    .from("labels")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  return { success: true };
}

export async function addLabelToTask(taskId: string, labelId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { error } = await supabase
    .from("task_labels")
    .insert([{ task_id: taskId, label_id: labelId }]);

  if (error) return { error: error.message };
  return { success: true };
}

export async function removeLabelFromTask(taskId: string, labelId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "User not authenticated" };

  const { error } = await supabase
    .from("task_labels")
    .delete()
    .eq("task_id", taskId)
    .eq("label_id", labelId);

  if (error) return { error: error.message };
  return { success: true };
}
