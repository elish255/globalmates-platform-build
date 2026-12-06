import type { Metadata } from 'next'
import { AppShell } from '@/components/app-shell'
import { ListingBrowser } from '@/components/listing-browser'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Pata Kazi Ulaya', description: 'Explore overseas opportunities from verified employers.' }
export const revalidate = 60

export default async function JobsPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('jobs').select('id,title,country,location,category,salary,currency,pay_period,short_description').eq('is_published',true).eq('is_verified',true).eq('employer_verified',true).eq('is_demo',false).order('created_at',{ascending:false})
  const listings = (data ?? []).map((item) => ({ id:item.id,title:item.title,country:item.country,location:item.location,category:item.category,salary:Number(item.salary),currency:item.currency,pay_period:item.pay_period,description:item.short_description,href:`/jobs/${item.id}` }))
  return <AppShell><main className="mx-auto min-h-[70vh] max-w-[1440px] px-5 py-14 md:px-10 md:py-20"><p className="text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Careers without borders</p><h1 className="mt-4 font-serif text-5xl text-white md:text-6xl">Pata Kazi Ulaya</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-white/55">Find overseas opportunities with clear pay, requirements, and employer verification. Review every detail and never pay a recruitment fee where local law prohibits it.</p><ListingBrowser kind="job" listings={listings}/><p className="mt-10 border-l border-[#d6b56d]/50 pl-4 text-xs leading-6 text-white/45">Only verified employers and opportunities are shown. We do not guarantee employment, visas, or travel. Confirm applicable fees, contract terms, and regulations directly with the relevant authorities.</p></main></AppShell>
}
