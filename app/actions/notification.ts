"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function generateBillNotifications() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  // Fetch all active subscriptions
  const { data: subscriptions, error: subError } = await supabase
    .from("subscriptions")
    .select("id, name, due_date")
    .eq("user_id", user.id)
    .eq("status", "active");

  if (subError || !subscriptions) {
    return { error: subError?.message || "Failed to fetch subscriptions" };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const notificationsToInsert = [];

  for (const sub of subscriptions) {
    if (!sub.due_date) continue;

    const dueDate = new Date(sub.due_date);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      // Overdue
      notificationsToInsert.push({
        user_id: user.id,
        reference_id: sub.id,
        type: "overdue_bill",
        message: `Tagihan ${sub.name} telah melewati jatuh tempo selama ${Math.abs(diffDays)} hari.`,
      });
    } else if (diffDays <= 7) {
      // Upcoming (within 7 days)
      notificationsToInsert.push({
        user_id: user.id,
        reference_id: sub.id,
        type: "upcoming_bill",
        message: `Tagihan ${sub.name} akan jatuh tempo dalam ${diffDays} hari.`,
      });
    }
  }

  if (notificationsToInsert.length > 0) {
    // Insert ignoring duplicates based on the UNIQUE constraint (reference_id, type)
    // Unfortunately, standard insert doesn't ignore conflicts in REST unless on_conflict is used.
    // However, if we don't specify on_conflict, it might throw an error for the whole batch.
    // Let's use upsert with ignoreDuplicates.
    const { error: insertError } = await supabase
      .from("notifications")
      .upsert(notificationsToInsert, {
        onConflict: "reference_id, type",
        ignoreDuplicates: true,
      });

    if (insertError) {
      console.error("Error inserting notifications:", insertError);
    }
  }

  return { success: true };
}

export async function getNotifications(limitCount?: number) {
  const limit = limitCount || 50;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { error: error.message };
  }

  return { data };
}

export async function markAsRead(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function toggleUnread(id: string, isRead: boolean) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: isRead })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function markAllAsRead() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteNotification(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function getPaginatedNotifications({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
  timeRange = "Semua Waktu",
}: {
  page?: number;
  limit?: number;
  search?: string;
  status?: "all" | "unread" | "read";
  timeRange?: "Hari Ini" | "7 Hari Terakhir" | "Bulan Ini" | "Semua Waktu";
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "User not authenticated" };
  }

  let query = supabase
    .from("notifications")
    .select("*", { count: "exact" })
    .eq("user_id", user.id);

  if (status === "unread") {
    query = query.eq("is_read", false);
  } else if (status === "read") {
    query = query.eq("is_read", true);
  }

  if (search) {
    query = query.ilike("message", `%${search}%`);
  }

  const now = new Date();
  if (timeRange === "Hari Ini") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    query = query.gte("created_at", today.toISOString());
  } else if (timeRange === "7 Hari Terakhir") {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    query = query.gte("created_at", last7Days.toISOString());
  } else if (timeRange === "Bulan Ini") {
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    query = query.gte("created_at", thisMonth.toISOString());
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  query = query.order("created_at", { ascending: false }).range(from, to);

  const { data, error, count } = await query;

  if (error) {
    return { error: error.message };
  }

  return { data, count };
}

// export async function createNotification(payload: {
//   userId: string;
//   type: string;
//   message: string;
//   referenceId?: string;
//   link?: string;
//   metadata?: Record<string, any>;
// }) {
//   const supabase = await createClient();

//   const {
//     data: { user },
//   } = await supabase.auth.getUser();
//   if (!user) {
//     return { error: "User not authenticated" };
//   }

//   const { data, error } = await supabase.from("notifications").insert([
//     {
//       user_id: payload.userId,
//       type: payload.type,
//       message: payload.message,
//       reference_id: payload.referenceId || null,
//       link: payload.link || null,
//       metadata: payload.metadata || {},
//     },
//   ]);

//   if (error) {
//     return { error: error.message };
//   }

//   return { success: true, data };
// }
