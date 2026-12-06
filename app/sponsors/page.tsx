import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { ListingBrowser } from '@/components/listing-browser'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Pata Sponsor', description: 'Browse verified adult profiles and explore meaningful international connections.' }
export const revalidate = 60

export default async function SponsorsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('sponsors').select('id,display_name,country,age,connection_category,introduction').eq('is_published',true).eq('is_verified',true).eq('is_demo',false).order('created_at',{ascending:false})
  const listings = (data ?? []).map((item) => ({ id:item.id, title:item.display_name, country:item.country, age:item.age, category:item.connection_category, description:item.introduction, href:`/sponsors/${item.id}` }))
  return <AppShell><main className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-14 md:px-10 md:py-20"><p className="text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Thoughtful introductions</p><h1 className="mt-4 font-serif text-5xl text-white md:text-6xl">Pata Sponsor</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-white/55">Browse verified profiles of adults seeking connection and companionship. Read each profile carefully and make your own decision—no connection or outcome is guaranteed.</p><ListingBrowser kind="sponsor" listings={listings}/><p className="mt-10 border-l border-[#d6b56d]/50 pl-4 text-xs leading-6 text-white/45">All listed members are adults. GLOBALMATES does not sell access to people, promise relationships, or guarantee sponsorship or financial support. Service fees, if ever applicable, cover disclosed administrative services only.</p></main></AppShell>
}
