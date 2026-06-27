import { createClient } from "@/utils/supabase/server";

export async function getDashboardData() {
  const supabase = await createClient();

  // Ambil user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, accounts: [], categories: [], transactions: [] };
  }

  // Jalankan query secara paralel agar lebih cepat (Enterprise scale optimization)
  const [
    accountsRes,
    categoriesRes,
    transactionsRes,
    subscriptionsRes,
    jobsRes,
    budgetsRes,
    monthlyPlansRes,
    pillarsRes,
  ] = await Promise.all([
    supabase
      .from("accounts")
      .select("*")
      .eq("is_archived", false)
      .order("name"),
    supabase.from("categories").select("*").order("name"),
    supabase
      .from("transactions")
      .select(
        `
        *,
        account:accounts!transactions_account_id_fkey(name),
        to_account:accounts!transactions_to_account_id_fkey(name),
        category:categories(name, icon)
      `
      )
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("subscriptions")
      .select(
        `
        *,
        account:accounts(name),
        category:categories(name, icon)
      `
      )
      .order("due_date", { ascending: true }),
    supabase
      .from("job_applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("budgets")
      .select("*, category:categories(name, icon)"),
    supabase
      .from("monthly_plans")
      .select("*"),
    supabase
      .from("budget_pillars")
      .select("*")
      .order("created_at", { ascending: true })
  ]);

  return {
    user,
    accounts: accountsRes.data || [],
    categories: categoriesRes.data || [],
    transactions: transactionsRes.data || [],
    subscriptions: subscriptionsRes.data || [],
    jobs: jobsRes.data || [],
    budgets: budgetsRes.data || [],
    monthlyPlans: monthlyPlansRes.data || [],
    pillars: pillarsRes.data || [],
  };
}
