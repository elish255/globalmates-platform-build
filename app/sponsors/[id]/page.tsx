import Image from 'next/image'
import { notFound } from 'next/navigation'
import { BadgeCheck, MapPin } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { ApplyAction } from '@/components/apply-action'
import { ReportListing } from '@/components/report-listing'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export default async function SponsorDetail({ params }: { params: Promise<{id:string}> }) {
  const {id}=await params
  const supabase=await createClient()
  const [{data:item},{data:{user}},{data:setting}]=await Promise.all([
    supabase.from('sponsors').select('id,display_name,country,age,introduction,about,interests,connection_category,expectations,photo_path,is_verified,is_published,is_demo').eq('id',id).eq('is_published',true).eq('is_verified',true).eq('is_demo',false).maybeSingle(),
    supabase.auth.getUser(),
    supabase.from('site_settings').select('value').eq('key','sponsor_service_fee').maybeSingle(),
  ])
  if(!item) notFound()
  let imageUrl: string|undefined
  if(item.photo_path) { const {data}=await createAdminClient().storage.from('sponsor-photos').createSignedUrl(item.photo_path,300); imageUrl=data?.signedUrl }
  const feeValue=setting?.value as {amount?:number;currency?:string;enabled?:boolean;description?:string}|null
  const fee={amount:feeValue?.amount??0,currency:feeValue?.currency??'TZS',enabled:feeValue?.enabled??false,description:feeValue?.description??''}
  return <AppShell><main className="mx-auto max-w-[1100px] px-5 py-12 md:px-10 md:py-20"><a href="/sponsors" className="text-xs text-white/50 hover:text-white">← Back to profiles</a><div className="mt-8 grid gap-8 lg:grid-cols-[1fr_.85fr]"><section className="border border-white/10 bg-[#151515] p-5 md:p-8"><div className="relative aspect-[4/3] overflow-hidden bg-[#0b0b0b]">{imageUrl?<Image src={imageUrl} alt={`Profile photo of ${item.display_name}`} fill unoptimized className="object-cover"/>:<div className="grid h-full place-items-center font-serif text-8xl text-[#d6b56d]/40">{item.display_name.slice(0,1)}</div>}</div><div className="mt-6 flex items-start justify-between gap-4"><div><span className="text-[9px] uppercase tracking-[.2em] text-[#d6b56d]">{item.connection_category}</span><h1 className="mt-2 font-serif text-4xl">{item.display_name}, {item.age}</h1><p className="mt-2 flex items-center gap-2 text-sm text-white/50"><MapPin size={14}/>{item.country}</p></div><span className="flex items-center gap-1.5 rounded-full border border-[#d6b56d]/30 px-3 py-1.5 text-[10px] text-[#f0d9a0]"><BadgeCheck size={14}/> Verified</span></div><p className="mt-6 text-sm leading-7 text-white/65">{item.about}</p><div className="mt-7"><h2 className="text-[10px] uppercase tracking-[.18em] text-[#d6b56d]">Interests</h2><div className="mt-3 flex flex-wrap gap-2">{item.interests.map((interest:string)=><span key={interest} className="border border-white/10 px-3 py-2 text-xs text-white/65">{interest}</span>)}</div></div><div className="mt-7 border-t border-white/10 pt-6"><h2 className="text-[10px] uppercase tracking-[.18em] text-[#d6b56d]">Expectations & terms</h2><p className="mt-3 text-sm leading-6 text-white/60">{item.expectations||'No additional expectations or terms have been stated.'}</p></div></section><aside><div className="border border-white/10 bg-[#111] p-6"><p className="text-[10px] uppercase tracking-[.2em] text-[#d6b56d]">A thoughtful introduction</p><p className="mt-4 text-sm leading-6 text-white/60">{item.introduction}</p></div><div className="mt-4"><ApplyAction kind="sponsor" listingId={item.id} isLoggedIn={Boolean(user)} fee={fee}/><ReportListing kind="sponsor" listingId={item.id}/></div></aside></div></main></AppShell>
}
