import Image from 'next/image'
import { notFound } from 'next/navigation'
import { BadgeCheck, BriefcaseBusiness, MapPin } from 'lucide-react'
import { AppShell } from '@/components/app-shell'
import { ApplyAction } from '@/components/apply-action'
import { ReportListing } from '@/components/report-listing'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export default async function JobDetail({ params }: { params:Promise<{id:string}> }) {
  const {id}=await params; const supabase=await createClient()
  const [{data:job},{data:{user}}]=await Promise.all([
    supabase.from('jobs').select('id,title,employer_name,country,location,category,salary,currency,pay_period,short_description,description,requirements,benefits,working_hours,accommodation,contract_duration,application_deadline,image_path,employer_verified,is_verified,is_published,is_demo').eq('id',id).eq('is_published',true).eq('is_verified',true).eq('employer_verified',true).eq('is_demo',false).maybeSingle(),
    supabase.auth.getUser(),
  ])
  if(!job) notFound()
  let imageUrl: string | undefined
  if(job.image_path) {
    const {data}=await createAdminClient().storage.from('job-images').createSignedUrl(job.image_path,300)
    imageUrl=data?.signedUrl
  }
  return <AppShell><main className="mx-auto max-w-[1100px] px-5 py-12 md:px-10 md:py-20"><a href="/jobs" className="text-xs text-white/50 hover:text-white">← Back to opportunities</a><div className="mt-8 grid gap-8 lg:grid-cols-[1fr_.7fr]"><section className="border border-white/10 bg-[#151515] p-6 md:p-9">{imageUrl&&<div className="relative mb-6 aspect-[16/7] overflow-hidden bg-[#0b0b0b]"><Image src={imageUrl} alt={`Image for ${job.title}`} fill unoptimized className="object-cover"/></div>}<span className="text-[9px] uppercase tracking-[.2em] text-[#d6b56d]">{job.category}</span><h1 className="mt-4 font-serif text-4xl md:text-5xl">{job.title}</h1><p className="mt-4 text-sm text-white/55">{job.employer_name}</p><p className="mt-3 flex items-center gap-2 text-sm text-white/50"><MapPin size={14}/>{job.location}, {job.country}</p><div className="mt-7 flex items-center gap-3 border-y border-white/10 py-5"><span className="text-2xl font-medium text-[#f0d9a0]">{job.currency} {Number(job.salary).toLocaleString()}</span><span className="text-xs text-white/45">per {job.pay_period}</span><span className="ml-auto flex items-center gap-1 text-[10px] text-[#f0d9a0]"><BadgeCheck size={14}/> Employer & role verified</span></div><p className="mt-7 text-sm leading-7 text-white/65">{job.description}</p><div className="mt-8 grid gap-6 sm:grid-cols-2">{[['Requirements',job.requirements],['Benefits',job.benefits]].map(([title,list])=><section key={title as string}><h2 className="text-[10px] uppercase tracking-[.18em] text-[#d6b56d]">{title as string}</h2><ul className="mt-3 flex flex-col gap-2 text-sm leading-6 text-white/60">{(list as string[]).length ? (list as string[]).map((item)=><li key={item}>· {item}</li>):<li>Details provided by employer.</li>}</ul></section>)}</div><dl className="mt-8 grid gap-x-8 gap-y-5 border-t border-white/10 pt-6 sm:grid-cols-2">{[['Working hours',job.working_hours],['Accommodation',job.accommodation],['Contract duration',job.contract_duration],['Apply by',job.application_deadline]].map(([label,value])=><div key={label as string}><dt className="text-[10px] uppercase tracking-[.15em] text-white/40">{label as string}</dt><dd className="mt-2 text-sm text-white/70">{value||'Not specified'}</dd></div>)}</dl><div className="mt-7 flex items-center gap-2 text-xs text-white/50"><BriefcaseBusiness size={15} className="text-[#d6b56d]"/> Verified employer · no employment or visa guarantee</div></section><aside><ApplyAction kind="job" listingId={job.id} isLoggedIn={Boolean(user)}/><ReportListing kind="job" listingId={job.id}/><p className="mt-4 border border-white/10 p-5 text-xs leading-6 text-white/45">Applying through GLOBALMATES is free. Never pay a recruitment fee where prohibited by local law. Verify contract terms and visa requirements independently.</p></aside></div></main></AppShell>
}
