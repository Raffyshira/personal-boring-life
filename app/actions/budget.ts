"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
// import { createNotification } from "./notification";

export async function upsertBudget(data: {
  category_id: string;
  amount: number;
  period: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (!data.category_id || !data.amount || !data.period) {
    return { error: "Missing required fields" };
  }

  // Check if budget exists for this period and category
  const { data: existing } = await supabase
    .from("budgets")
    .select("id")
    .eq("user_id", user.id)
    .eq("category_id", data.category_id)
    .eq("period", data.period)
    .single();

  let error;

  if (existing) {
    const { error: updateError } = await supabase
      .from("budgets")
      .update({ amount: data.amount, updated_at: new Date().toISOString() })
      .eq("id", existing.id);
    error = updateError;
  } else {
    const { error: insertError } = await supabase.from("budgets").insert({
      user_id: user.id,
      category_id: data.category_id,
      amount: data.amount,
      period: data.period,
    });
    error = insertError;
  }

  if (error) {
    console.error("Upsert budget error:", error);
    return { error: "Failed to save budget" };
  }

  // await createNotification({
  //   userId: user.id,
  //   type: "system",
  //   message: `Anggaran berhasil ${existing ? 'diperbarui' : 'disimpan'}.`,
  //   metadata: { title: "Anggaran Disimpan" }
  // });

  revalidatePath("/dashboard/budgeting");
  return { success: true };
}

export async function deleteBudget(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("budgets")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Delete budget error:", error);
    return { error: "Failed to delete budget" };
  }

  revalidatePath("/dashboard/budgeting");
  return { success: true };
}

export async function bulkUpsertBudgets(
  budgets: {
    category_id: string;
    amount: number;
    period: string;
  }[]
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (!budgets || budgets.length === 0) {
    return { error: "No budgets to save" };
  }

  const records = budgets.map((b) => ({
    user_id: user.id,
    category_id: b.category_id,
    amount: b.amount,
    period: b.period,
  }));

  const { error } = await supabase
    .from("budgets")
    .upsert(records, { onConflict: "user_id, category_id, period" });

  if (error) {
    console.error("Bulk upsert budgets error:", error);
    return { error: "Failed to save budgets" };
  }

  revalidatePath("/dashboard/budgeting");
  return { success: true };
}

export async function saveMonthlyPlan(data: {
  period: string;
  expected_income: number;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (!data.period || data.expected_income === undefined) {
    return { error: "Missing required fields" };
  }

  const { error } = await supabase.from("monthly_plans").upsert(
    {
      user_id: user.id,
      period: data.period,
      expected_income: data.expected_income,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id, period" }
  );

  if (error) {
    console.error("Save monthly plan error:", error);
    return { error: "Failed to save monthly plan" };
  }

  revalidatePath("/dashboard/budgeting");
  return { success: true };
}
