import { GlobalMatesHome } from '@/components/globalmates-home'
import { createClient } from '@/lib/supabase/server'

export const revalidate = 60

export default async function Page() {
  const supabase = await createClient()
  const [{ data: sponsors }, { data: jobs }] = await Promise.all([
    supabase.from('sponsors').select('id,display_name,country,age,connection_category,introduction').eq('is_published', true).eq('is_verified', true).eq('is_demo', false).order('created_at', { ascending: false }).limit(2),
    supabase.from('jobs').select('id,title,country,location,salary,currency,pay_period,category').eq('is_published', true).eq('is_verified', true).eq('employer_verified', true).eq('is_demo', false).order('created_at', { ascending: false }).limit(2),
  ])
  return <GlobalMatesHome sponsors={sponsors ?? []} jobs={jobs ?? []} />
}
