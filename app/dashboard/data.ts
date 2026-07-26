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
    tasksRes,
    habitsRes,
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
    supabase.from("budgets").select("*, category:categories(name, icon)"),
    supabase.from("monthly_plans").select("*"),
    supabase
      .from("budget_pillars")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("habits")
      .select("*, habit_logs(*)")
      .order("created_at", { ascending: true }),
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
    tasks: tasksRes.data || [],
    habits: habitsRes.data || [],
  };
}

export type GetPaginatedTransactionsParams = {
  page?: number;
  pageSize?: number;
  search?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  categories?: string[];
  accounts?: string[];
};

export async function getPaginatedTransactions(
  params: GetPaginatedTransactionsParams
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { data: [], count: 0 };
  }

  const {
    page = 1,
    pageSize = 10,
    search,
    type,
    dateFrom,
    dateTo,
    categories,
    accounts,
  } = params;

  let query = supabase.from("transactions").select(
    `
      *,
      account:accounts!transactions_account_id_fkey(name),
      to_account:accounts!transactions_to_account_id_fkey(name),
      category:categories(name, icon)
    `,
    { count: "exact" }
  );

  // Filters
  if (type && type !== "all") {
    query = query.eq("type", type);
  }

  if (dateFrom) {
    query = query.gte("date", dateFrom);
  }

  if (dateTo) {
    query = query.lte("date", dateTo);
  }

  if (categories && categories.length > 0) {
    query = query.in("category_id", categories);
  }

  if (accounts && accounts.length > 0) {
    // Or condition for account_id or to_account_id
    const accountsStr = accounts.join(",");
    query = query.or(
      `account_id.in.(${accountsStr}),to_account_id.in.(${accountsStr})`
    );
  }

  if (search) {
    // Search in notes
    query = query.ilike("notes", `%${search}%`);
    // Ideally we'd also search in category name or account name, but Supabase RPC or text search
    // is better for relational searches. We'll stick to notes for now to keep it simple.
  }

  // Pagination
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count, error } = await query
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("Error fetching paginated transactions:", error);
    return { data: [], count: 0 };
  }

  return { data, count: count || 0 };
}
