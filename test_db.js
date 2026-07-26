import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
)

async function test() {
  const { data, error } = await supabase.from('tasks').select('is_priority').limit(1)
  console.log(error ? 'Error: ' + error.message : 'Success: ' + !!data)
}
test()
