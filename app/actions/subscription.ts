"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
// import { createNotification } from "./notification";

export async function addSubscription(data: {
  account_id: string;
  category_id?: string;
  name: string;
  amount: number;
  due_date: string;
  status?: "active" | "inactive";
  frequency?: string;
  is_auto_pay?: boolean;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (!data.account_id || !data.name || !data.amount || !data.due_date) {
    return { error: "Missing required fields" };
  }

  const { error } = await supabase.from("subscriptions").insert({
    user_id: user.id,
    account_id: data.account_id,
    category_id: data.category_id || null,
    name: data.name,
    amount: data.amount,
    due_date: data.due_date,
    status: data.status || "active",
    frequency: data.frequency || "monthly",
    is_auto_pay: data.is_auto_pay || false,
  });

  if (error) {
    console.error("Insert subscription error:", error);
    return { error: "Failed to add subscription" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/subscriptions");
  return { success: true };
}

export async function updateSubscription(
  id: string,
  data: {
    account_id: string;
    category_id?: string;
    name: string;
    amount: number;
    due_date: string;
    status: "active" | "inactive";
    frequency?: string;
    is_auto_pay?: boolean;
  }
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (!data.account_id || !data.name || !data.amount || !data.due_date) {
    return { error: "Missing required fields" };
  }

  const { error } = await supabase
    .from("subscriptions")
    .update({
      account_id: data.account_id,
      category_id: data.category_id || null,
      name: data.name,
      amount: data.amount,
      due_date: data.due_date,
      status: data.status,
      frequency: data.frequency || "monthly",
      is_auto_pay: data.is_auto_pay || false,
    })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Update subscription error:", error);
    return { error: "Failed to update subscription" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/subscriptions");
  return { success: true };
}

export async function deleteSubscription(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("subscriptions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    console.error("Delete subscription error:", error);
    return { error: "Failed to delete subscription" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/subscriptions");
  return { success: true };
}

export async function markSubscriptionAsPaid(subscriptionId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Fetch the subscription details
  const { data: subscription, error: fetchError } = await supabase
    .from("subscriptions")
    .select("*")
    .eq("id", subscriptionId)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !subscription) {
    console.error("Fetch subscription error:", fetchError);
    return { error: "Subscription not found" };
  }

  // Create a transaction
  const transactionDate = new Date().toISOString();

  const { error: insertTxError } = await supabase.from("transactions").insert({
    user_id: user.id,
    account_id: subscription.account_id,
    category_id: subscription.category_id,
    amount: subscription.amount,
    type: "expense",
    date: transactionDate,
    notes: `Payment for ${subscription.name}`,
    subscription_id: subscription.id,
  });

  if (insertTxError) {
    console.error("Insert transaction error:", insertTxError);
    return { error: "Failed to create transaction" };
  }

  // Advance due date based on frequency
  const currentDueDate = new Date(subscription.due_date);

  if (subscription.frequency === "daily") {
    currentDueDate.setDate(currentDueDate.getDate() + 1);
  } else if (subscription.frequency === "weekly") {
    currentDueDate.setDate(currentDueDate.getDate() + 7);
  } else if (subscription.frequency === "yearly") {
    currentDueDate.setFullYear(currentDueDate.getFullYear() + 1);
  } else {
    // Default to monthly
    currentDueDate.setMonth(currentDueDate.getMonth() + 1);
  }

  const newDueDate = currentDueDate.toISOString().split("T")[0]; // Format YYYY-MM-DD

  const { error: updateSubError } = await supabase
    .from("subscriptions")
    .update({ due_date: newDueDate })
    .eq("id", subscription.id)
    .eq("user_id", user.id);

  if (updateSubError) {
    console.error("Update subscription due date error:", updateSubError);
    return { error: "Failed to update subscription due date" };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/subscriptions");
  return { success: true };
}
