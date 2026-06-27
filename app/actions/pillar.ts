'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertPillar(data: {
  id?: string
  name: string
  percentage: number
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  if (!data.name || typeof data.percentage !== 'number') {
    return { error: 'Name and percentage are required' }
  }

  const payload = {
    user_id: user.id,
    name: data.name,
    percentage: data.percentage,
  }

  let error;

  if (data.id) {
    const { error: updateError } = await supabase
      .from('budget_pillars')
      .update(payload)
      .eq('id', data.id)
      .eq('user_id', user.id)
    error = updateError;
  } else {
    const { error: insertError } = await supabase
      .from('budget_pillars')
      .insert(payload)
    error = insertError;
  }

  if (error) {
    console.error('Upsert pillar error:', error)
    return { error: 'Failed to save budget pillar' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}

export async function deletePillar(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('budget_pillars')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('Delete pillar error:', error)
    return { error: 'Failed to delete budget pillar' }
  }

  revalidatePath('/dashboard')
  return { success: true }
}
