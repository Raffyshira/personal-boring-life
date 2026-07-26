'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertCategory(data: {
  id?: string
  name: string
  type: 'income' | 'expense'
  icon?: string
  pillar_id?: string | null
  parent_id?: string | null
  is_fixed_expense?: boolean
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (!data.name || !data.type) {
    return { error: 'Name and type are required' }
  }

  const payload = {
    user_id: user.id,
    name: data.name,
    type: data.type,
    icon: data.icon || 'HelpCircle',
    pillar_id: data.type === 'expense' ? data.pillar_id || null : null,
    parent_id: data.type === 'expense' ? data.parent_id || null : null,
    is_fixed_expense: data.type === 'expense' ? data.is_fixed_expense || false : false,
  }

  let error;

  if (data.id) {
    // Update
    const { error: updateError } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', data.id)
      .eq('user_id', user.id)
    error = updateError;
  } else {
    // Insert
    const { error: insertError } = await supabase
      .from('categories')
      .insert(payload)
    error = insertError;
  }

  if (error) {
    console.error('Upsert category error:', error)
    return { error: 'Failed to save category' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteCategory(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Delete category error:', error)
    return { error: 'Failed to delete category' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}
