'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addAccount(data: {
  name: string
  type: string
  initial_balance: number
}) {
  const supabase = await createClient()

  // Ambil user id
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Validasi input
  if (!data.name || !data.type) {
    return { error: 'Missing required fields' }
  }

  if (data.type === 'cash') {
    const { count } = await supabase
      .from('accounts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('type', 'cash')
    
    if (count && count > 0) {
      return { error: 'You can only have one cash account' }
    }
  }

  const { error } = await supabase.from('accounts').insert({
    user_id: user.id,
    name: data.name,
    type: data.type,
    initial_balance: data.initial_balance || 0,
  })

  if (error) {
    console.error('Insert account error:', error)
    return { error: 'Failed to add account' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function editAccount(data: {
  id: string
  name: string
  type: string
  initial_balance: number
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (!data.id || !data.name || !data.type) {
    return { error: 'Missing required fields' }
  }

  if (data.type === 'cash') {
    const { count } = await supabase
      .from('accounts')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('type', 'cash')
      .neq('id', data.id)
    
    if (count && count > 0) {
      return { error: 'You can only have one cash account' }
    }
  }

  const { error } = await supabase
    .from('accounts')
    .update({
      name: data.name,
      type: data.type,
      initial_balance: data.initial_balance || 0,
    })
    .eq('id', data.id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Update account error:', error)
    return { error: 'Failed to update account' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteAccount(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (!id) return { error: 'Missing account id' }

  // Check if account has transactions
  const { count } = await supabase
    .from('transactions')
    .select('*', { count: 'exact', head: true })
    .or(`account_id.eq.${id},to_account_id.eq.${id}`)

  if (count && count > 0) {
    // Soft delete (archive)
    const { error } = await supabase
      .from('accounts')
      .update({ is_archived: true })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Archive account error:', error)
      return { error: 'Failed to archive account' }
    }
  } else {
    // Hard delete
    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Delete account error:', error)
      return { error: 'Failed to delete account' }
    }
  }

  revalidatePath('/dashboard')
  return { success: true }
}
