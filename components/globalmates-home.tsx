'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, Globe2, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react'

type Sponsor = { id: string; display_name: string; country: string; age: number; connection_category: string; introduction: string }
type Job = { id: string; title: string; country: string; location: string; salary: number; currency: string; pay_period: string; category: string }

export function GlobalMatesHome({ sponsors, jobs }: { sponsors: Sponsor[]; jobs: Job[] }) {
  const [activeTab, setActiveTab] = useState<'sponsor' | 'jobs'>('sponsor')

  return (
    <main>
      <section className="relative isolate min-h-[650px] overflow-hidden border-b border-white/10 md:min-h-[740px]">
        <Image src="/globalmates-editorial.png" alt="A poised professional in an international lounge" fill priority sizes="100vw" className="-z-20 object-cover object-[center_35%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#080808] via-[#080808]/90 to-[#080808]/30" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/20" />
        <div className="mx-auto flex min-h-[650px] max-w-[1440px] items-center px-5 py-20 md:min-h-[740px] md:px-10">
          <div className="max-w-[680px] rise-in">
            <p className="mb-7 flex items-center gap-3 text-[10px] font-medium uppercase tracking-[.34em] text-[#f0d9a0]"><span className="h-px w-10 bg-[#d6b56d]" />A more connected world</p>
            <h1 className="font-serif text-[clamp(3.5rem,9vw,7.1rem)] leading-[.95] tracking-[-.055em] text-white text-balance">Connections<br /><span className="italic text-[#d6b56d]">Beyond Borders.</span></h1>
            <p className="mt-8 max-w-[490px] text-base leading-7 text-white/70 md:text-lg md:leading-8">Discover meaningful international connections and explore verified opportunities abroad.</p>
            <div className="mt-9 grid w-full max-w-[560px] grid-cols-2 gap-2" role="tablist" aria-label="Choose a GlobalMates service">
              <button id="sponsor-tab" type="button" role="tab" aria-selected={activeTab === 'sponsor'} aria-controls="service-listings" onClick={() => setActiveTab('sponsor')} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border px-3 text-center text-[10px] font-semibold tracking-[.1em] transition sm:px-5 sm:text-[11px] sm:tracking-[.15em] ${activeTab === 'sponsor' ? 'border-[#d6b56d] bg-[#d6b56d] text-[#080808]' : 'border-[#d6b56d]/50 bg-[#080808]/80 text-white/70 hover:text-white'}`}>
                PATA SPONSOR <ArrowUpRight size={15} aria-hidden="true" />
              </button>
              <button id="jobs-tab" type="button" role="tab" aria-selected={activeTab === 'jobs'} aria-controls="service-listings" onClick={() => setActiveTab('jobs')} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border px-3 text-center text-[10px] font-semibold tracking-[.1em] transition sm:px-5 sm:text-[11px] sm:tracking-[.15em] ${activeTab === 'jobs' ? 'border-[#d6b56d] bg-[#d6b56d] text-[#080808]' : 'border-[#d6b56d]/50 bg-[#080808]/80 text-white/70 hover:text-white'}`}>
                PATA KAZI ULAYA <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-11 flex items-center gap-3 text-[10px] uppercase tracking-[.15em] text-white/50"><ShieldCheck size={15} className="text-[#d6b56d]" /> Adults 18+ · Verified listings only</div>
          </div>
        </div>
        <a href="#services" className="absolute bottom-7 right-8 hidden items-center gap-2 text-[9px] uppercase tracking-[.22em] text-white/55 md:flex">Discover <ArrowDown size={13} /></a>
      </section>

      <section id="services" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <div><p className="mb-5 text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">The GlobalMates difference</p><h2 className="max-w-[500px] font-serif text-4xl leading-tight text-white md:text-5xl">Opportunity should feel <span className="italic text-[#d6b56d]">human.</span></h2></div>
          <p className="max-w-[620px] text-sm leading-7 text-white/60 md:text-base">A considered space for people ready to build a connection or take their career further. Two distinct services, held to one standard of care: clear expectations, verified listings, and respect for every person behind the profile.</p>
        </div>
        <div className="gold-rule my-12" />
        <div className="grid gap-5">
          {activeTab === 'sponsor' ? <Link href="/sponsors" className="group relative min-h-[310px] overflow-hidden border border-white/10 bg-[#151515] p-8 transition hover:border-[#d6b56d]/50 md:p-11">
            <div className="flex items-start justify-between"><span className="grid size-12 place-items-center border border-[#d6b56d]/40 text-[#d6b56d]"><HeartHandshake size={22} strokeWidth={1.4} /></span><ArrowUpRight className="text-white/35 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#d6b56d]" size={20} /></div>
            <p className="mt-12 text-[9px] uppercase tracking-[.24em] text-[#d6b56d]">Meaningful connections</p><h3 className="mt-3 font-serif text-3xl text-white">Pata Sponsor</h3><p className="mt-3 max-w-[400px] text-sm leading-6 text-white/55">Explore adult profiles, learn about their intentions, and decide at your own pace.</p>
            <span className="mt-7 inline-flex items-center gap-2 text-[10px] font-medium tracking-[.15em] text-white">EXPLORE PROFILES <ArrowRight size={13} className="text-[#d6b56d]" /></span>
          </Link> : <Link href="/jobs" className="group relative min-h-[310px] overflow-hidden border border-white/10 bg-[#151515] p-8 transition hover:border-[#d6b56d]/50 md:p-11">
            <div className="flex items-start justify-between"><span className="grid size-12 place-items-center border border-[#d6b56d]/40 text-[#d6b56d]"><BriefcaseBusiness size={21} strokeWidth={1.4} /></span><ArrowUpRight className="text-white/35 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#d6b56d]" size={20} /></div>
            <p className="mt-12 text-[9px] uppercase tracking-[.24em] text-[#d6b56d]">Verified opportunities</p><h3 className="mt-3 font-serif text-3xl text-white">Pata Kazi Ulaya</h3><p className="mt-3 max-w-[400px] text-sm leading-6 text-white/55">Browse overseas roles with transparent details and employer verification before you apply.</p>
            <span className="mt-7 inline-flex items-center gap-2 text-[10px] font-medium tracking-[.15em] text-white">EXPLORE JOBS <ArrowRight size={13} className="text-[#d6b56d]" /></span>
          </Link>}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#10100f]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:px-10 md:py-24 lg:grid-cols-[.72fr_1.28fr]">
          <div><p className="mb-5 text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Trust, without shortcuts</p><h2 className="font-serif text-4xl leading-tight md:text-5xl">Good decisions<br />start with <i className="text-[#d6b56d]">clarity.</i></h2><p className="mt-6 max-w-sm text-sm leading-7 text-white/55">Every listing is reviewed before publication. We believe you deserve the facts before you make a decision.</p></div>
          <div className="grid gap-7 sm:grid-cols-2">
            {[[BadgeCheck,'Verified, not assumed','Profiles and employers are reviewed before a listing can go live.'],[ShieldCheck,'Adults 18+ only','We do not publish underage profiles. Report anything that feels unsafe.'],[Globe2,'Clear expectations','Service terms and any applicable administrative fees are disclosed in advance.'],[Sparkles,'No promises, only process','No guarantee of relationships, employment, visas, travel, or financial support.']].map(([Icon,title,body])=>{
              const IconComponent = Icon as typeof BadgeCheck
              return <div className="border-l border-[#d6b56d]/50 pl-5" key={title as string}><IconComponent size={18} className="mb-4 text-[#d6b56d]" /><h3 className="text-sm font-medium text-white">{title as string}</h3><p className="mt-2 text-xs leading-6 text-white/50">{body as string}</p></div>
            })}
          </div>
        </div>
      </section>

      <section id="service-listings" role="tabpanel" aria-labelledby={activeTab === 'sponsor' ? 'sponsor-tab' : 'jobs-tab'} className="mx-auto max-w-[1440px] px-5 py-20 md:px-10">
        <div className="mb-8 flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.3em] text-[#d6b56d]">Reviewed and current</p><h2 className="mt-3 font-serif text-3xl">{activeTab === 'sponsor' ? 'Recently verified profiles' : 'Recently verified jobs'}</h2></div><Link href={activeTab === 'sponsor' ? '/sponsors' : '/jobs'} className="text-xs text-[#d6b56d]">Browse all <ArrowRight className="ml-1 inline" size={14} /></Link></div>
        <div className="grid gap-4 md:grid-cols-2">
          {activeTab === 'sponsor' && sponsors.slice(0,2).map(profile=><Link key={profile.id} href={`/sponsors/${profile.id}`} className="border border-white/10 bg-[#151515] p-6 transition hover:border-[#d6b56d]/50"><div className="flex justify-between"><span className="text-[9px] uppercase tracking-[.18em] text-[#d6b56d]">{profile.connection_category}</span><BadgeCheck size={16} className="text-[#d6b56d]" /></div><h3 className="mt-5 font-serif text-2xl">{profile.display_name}, {profile.age}</h3><p className="mt-1 text-xs text-white/50">{profile.country}</p><p className="mt-4 line-clamp-2 text-sm leading-6 text-white/65">{profile.introduction}</p><span className="mt-5 inline-block text-[10px] tracking-[.15em] text-[#f0d9a0]">SOMA ZAIDI →</span></Link>)}
          {activeTab === 'jobs' && jobs.slice(0,2).map(job=><Link key={job.id} href={`/jobs/${job.id}`} className="border border-white/10 bg-[#151515] p-6 transition hover:border-[#d6b56d]/50"><div className="flex justify-between"><span className="text-[9px] uppercase tracking-[.18em] text-[#d6b56d]">{job.category}</span><BadgeCheck size={16} className="text-[#d6b56d]" /></div><h3 className="mt-5 font-serif text-2xl">{job.title}</h3><p className="mt-1 text-xs text-white/50">{job.location}, {job.country}</p><p className="mt-4 text-sm text-white/65">{job.currency} {Number(job.salary).toLocaleString()} / {job.pay_period}</p><span className="mt-5 inline-block text-[10px] tracking-[.15em] text-[#f0d9a0]">SOMA ZAIDI →</span></Link>)}
          {activeTab === 'sponsor' && sponsors.length === 0 && <p className="text-sm leading-6 text-white/55">No verified sponsor profiles are available right now.</p>}
          {activeTab === 'jobs' && jobs.length === 0 && <p className="text-sm leading-6 text-white/55">No verified job listings are available right now.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-20 md:px-10 md:pb-28"><div className="flex flex-col justify-between gap-8 border border-[#d6b56d]/30 bg-[#151515] p-8 md:flex-row md:items-center md:p-12"><div><p className="text-[10px] uppercase tracking-[.25em] text-[#d6b56d]">Your next chapter starts here</p><h2 className="mt-3 font-serif text-3xl md:text-4xl">Meet the world with confidence.</h2></div><Link href="/register" className="inline-flex min-h-12 items-center justify-center gap-3 self-start rounded-sm bg-[#d6b56d] px-7 text-[10px] font-semibold tracking-[.15em] text-[#080808] transition hover:bg-[#f0d9a0] md:self-auto">CREATE YOUR ACCOUNT <ArrowUpRight size={15} /></Link></div><p className="mx-auto mt-7 max-w-4xl text-center text-[10px] leading-5 text-white/35">GLOBALMATES does not guarantee relationships, marriage, sponsorship, visas, travel, employment, or financial support. Only verified listings are shown. Review our <Link className="underline underline-offset-2 hover:text-white/70" href="/terms">Terms</Link> and <Link className="underline underline-offset-2 hover:text-white/70" href="/privacy">Privacy Policy</Link>.</p></section>
      <SiteFooter />
    </main>
  )
}

export function SiteFooter() {
  return <footer className="border-t border-white/10 bg-[#080808]"><div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-10"><Link href="/" className="text-xs font-semibold tracking-[.2em]">GLOBALMATES<span className="ml-3 font-normal tracking-normal text-white/45">Connections Beyond Borders.</span></Link><nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-[10px] text-white/45"><Link href="/safety">Safety</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/safety">Safety</Link><Link href="/login">Account</Link></nav><p className="text-[10px] text-white/35">© {new Date().getFullYear()} GLOBALMATES · Adults 18+</p></div></footer>
}
