"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function getUserSettings() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: "Unauthorized" };

  const { data, error } = await supabase
    .from("user_settings")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error && error.code === "PGRST116") {
    return { data: { onboarding_state: {} }, error: null };
  }

  if (error) {
    console.error("Error fetching user settings:", error);
    return { data: null, error: "Failed to fetch settings" };
  }

  return { data, error: null };
}

export async function updateOnboardingState(
  tourKey: string,
  completed: boolean
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // First get current settings
  const { data: currentSettings } = await supabase
    .from("user_settings")
    .select("onboarding_state")
    .eq("user_id", user.id)
    .single();

  const currentState = currentSettings?.onboarding_state || {};
  const newState = {
    ...currentState,
    [tourKey]: completed,
  };

  const { error } = await supabase.from("user_settings").upsert({
    user_id: user.id,
    onboarding_state: newState,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    console.error("Error updating onboarding state:", error);
    return { error: "Failed to update onboarding state" };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
