"use server";

import { createClient } from "@/utils/supabase/server";

export async function updateProfile(data: {
  fullName: string;
  latitude: number | null;
  longitude: number | null;
  address_text?: string;
  avatar_url?: string;
  timezone: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  // 1. Update Auth Metadata (Nama Lengkap)
  const { error: authError } = await supabase.auth.updateUser({
    data: { username: data.fullName },
  });
  if (authError) return { error: authError.message };

  // 2. Update Profiles Table (Lokasi & Username)
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    email: user.email,
    username: data.fullName,
    latitude: data.latitude,
    longitude: data.longitude,
    address_text: data.address_text,
    avatar_url: data.avatar_url,
    timezone: data.timezone,
    updated_at: new Date().toISOString(),
  });

  if (profileError) {
    console.error("Profile update error:", profileError);
    return { error: profileError.message };
  }

  return { success: true };
}

export async function requestAccountDeletion() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", user.id);

  if (error) {
    return { error: "Gagal mengajukan penghapusan akun: " + error.message };
  }

  return { success: true };
}

export async function cancelAccountDeletion() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ deleted_at: null })
    .eq("id", user.id);

  if (error) {
    return { error: "Gagal membatalkan penghapusan akun: " + error.message };
  }

  return { success: true };
}
