"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleHabitCompletion(habitId: string, completedDate: string, isCompleted: boolean) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  if (isCompleted) {
    // Insert a new log
    const { error } = await supabase.from("habit_logs").insert({
      habit_id: habitId,
      completed_date: completedDate,
    });

    if (error) {
      console.error("Error inserting habit log:", error);
      return { error: error.message };
    }
  } else {
    // Delete the log for this date
    const { error } = await supabase
      .from("habit_logs")
      .delete()
      .match({ habit_id: habitId, completed_date: completedDate });

    if (error) {
      console.error("Error deleting habit log:", error);
      return { error: error.message };
    }
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function createHabit(name: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Not authenticated" };
  }

  const { error } = await supabase.from("habits").insert({
    name,
    user_id: user.id,
  });

  if (error) {
    console.error("Error creating habit:", error);
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
