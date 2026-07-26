'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addTransaction(data: {
  account_id: string
  to_account_id?: string
  category_id?: string
  amount: number
  type: 'income' | 'expense' | 'transfer'
  date: string
  notes?: string
  proof_url?: string
}) {
  const supabase = await createClient()

  // Ambil user id
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Validasi input
  if (!data.account_id || !data.amount || !data.type || !data.date) {
    return { error: 'Missing required fields' }
  }

  if (data.type === 'transfer' && !data.to_account_id) {
    return { error: 'Transfer must have a destination account' }
  }

  const { error } = await supabase.from('transactions').insert({
    user_id: user.id,
    account_id: data.account_id,
    to_account_id: data.type === 'transfer' ? data.to_account_id : null,
    category_id: data.type === 'transfer' ? null : data.category_id,
    amount: data.amount,
    type: data.type,
    date: data.date,
    notes: data.notes || null,
    proof_url: data.proof_url || null,
  })

  if (error) {
    console.error('Insert transaction error:', error)
    return { error: 'Failed to add transaction' }
  }

  let warningMessage;
  if (data.type === 'expense' && data.category_id) {
    warningMessage = await checkBudgetWarning(supabase, user.id, data.category_id, data.date);
  }

  revalidatePath('/dashboard')
  return { success: true, warning: warningMessage }
}

export async function seedInitialData() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Cek apakah user sudah punya akun (dompet)
  const { data: existingAccounts } = await supabase
    .from('accounts')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)

  if (!existingAccounts || existingAccounts.length === 0) {
    // Buat akun default
    await supabase.from('accounts').insert([
      { user_id: user.id, name: 'Cash', type: 'cash', initial_balance: 0 },
    ])

    // Buat kategori default
    await supabase.from('categories').insert([
      { user_id: user.id, name: 'Gaji', type: 'income', icon: 'Wallet' },
      { user_id: user.id, name: 'Makanan', type: 'expense', icon: 'Utensils' },
      { user_id: user.id, name: 'Transportasi', type: 'expense', icon: 'Car' },
    ])
    
    revalidatePath('/dashboard')
    return { success: true, message: 'Seeded initial data' }
  }

  return { success: true, message: 'Data already seeded' }
}

export async function deleteTransaction(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Delete transaction error:', error)
    return { error: 'Failed to delete transaction' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function bulkDeleteTransactions(ids: string[]) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  
  if (!ids || ids.length === 0) {
    return { error: 'No transactions selected' }
  }

  const { error } = await supabase
    .from('transactions')
    .delete()
    .in('id', ids)
    .eq('user_id', user.id)

  if (error) {
    console.error('Bulk delete transaction error:', error)
    return { error: 'Failed to delete transactions' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateTransaction(
  id: string,
  data: {
    account_id: string
    to_account_id?: string
    category_id?: string
    amount: number
    type: 'income' | 'expense' | 'transfer'
    date: string
    notes?: string
    proof_url?: string
  }
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (!data.account_id || !data.amount || !data.type || !data.date) {
    return { error: 'Missing required fields' }
  }

  if (data.type === 'transfer' && !data.to_account_id) {
    return { error: 'Transfer must have a destination account' }
  }

  const { error } = await supabase
    .from('transactions')
    .update({
      account_id: data.account_id,
      to_account_id: data.type === 'transfer' ? data.to_account_id : null,
      category_id: data.type === 'transfer' ? null : data.category_id,
      amount: data.amount,
      type: data.type,
      date: data.date,
      notes: data.notes || null,
      proof_url: data.proof_url || null,
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Update transaction error:', error)
    return { error: 'Failed to update transaction' }
  }

  let warningMessage;
  if (data.type === 'expense' && data.category_id) {
    warningMessage = await checkBudgetWarning(supabase, user.id, data.category_id, data.date);
  }

  revalidatePath('/dashboard')
  return { success: true, warning: warningMessage }
}

async function checkBudgetWarning(supabase: any, userId: string, categoryId: string, dateStr: string) {
  const period = dateStr.substring(0, 7); // yyyy-mm
  const { data: budget } = await supabase
    .from('budgets')
    .select('amount, category:categories(name)')
    .eq('user_id', userId)
    .eq('category_id', categoryId)
    .eq('period', period)
    .single()

  if (!budget) return undefined;

  const startOfMonth = `${period}-01`;
  const d = new Date(parseInt(period.substring(0,4)), parseInt(period.substring(5,7)), 0);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const endOfMonth = `${year}-${month}-${day}`;

  const { data: expenses } = await supabase
    .from('transactions')
    .select('amount')
    .eq('user_id', userId)
    .eq('type', 'expense')
    .eq('category_id', categoryId)
    .gte('date', startOfMonth)
    .lte('date', endOfMonth)

  const totalSpent = expenses?.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0) || 0;
  
  if (totalSpent > Number(budget.amount)) {
    const categoryName = Array.isArray(budget.category) ? budget.category[0]?.name : budget.category?.name || 'Kategori ini';
    return `Pengeluaran ${categoryName} bulan ini melebihi batas budget!`;
  }
  return undefined;
}

export async function exportTransactionsData(params: {
  search?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  categories?: string[];
  accounts?: string[];
}) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { search, type, dateFrom, dateTo, categories, accounts } = params;

  let query = supabase.from("transactions").select(`
    *,
    account:accounts!transactions_account_id_fkey(name),
    to_account:accounts!transactions_to_account_id_fkey(name),
    category:categories(name, icon)
  `);

  if (type && type !== "all") query = query.eq("type", type);
  if (dateFrom) query = query.gte("date", dateFrom);
  if (dateTo) query = query.lte("date", dateTo);
  if (categories && categories.length > 0) query = query.in("category_id", categories);
  
  if (accounts && accounts.length > 0) {
    const accountsStr = accounts.join(",");
    query = query.or(`account_id.in.(${accountsStr}),to_account_id.in.(${accountsStr})`);
  }

  if (search) query = query.ilike("notes", `%${search}%`);

  const { data, error } = await query
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error exporting transactions:", error);
    return { error: "Failed to export data" };
  }

  return { data };
}

