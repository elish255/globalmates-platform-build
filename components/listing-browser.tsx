'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Search, MapPin, BadgeCheck, ArrowUpRight, BriefcaseBusiness } from 'lucide-react'

type Listing = {
  id: string; title: string; country: string; category: string; image?: string | null
  description: string; href: string; age?: number; salary?: number; currency?: string; pay_period?: string; location?: string
}

export function ListingBrowser({ kind, listings }: { kind: 'sponsor' | 'job'; listings: Listing[] }) {
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('All countries')
  const [category, setCategory] = useState('All categories')
  const [ageBand, setAgeBand] = useState('Any age')
  const [minimumSalary, setMinimumSalary] = useState('')
  const [maximumSalary, setMaximumSalary] = useState('')
  const countries = useMemo(() => ['All countries', ...new Set(listings.map((item) => item.country).sort())], [listings])
  const categories = useMemo(() => ['All categories', ...new Set(listings.map((item) => item.category).sort())], [listings])
  const filtered = listings.filter((item) => {
    const matchesText = `${item.title} ${item.country} ${item.category} ${item.description}`.toLowerCase().includes(search.toLowerCase())
    const matchesAge = kind === 'job' || ageBand === 'Any age' || (ageBand === '18–29' && (item.age ?? 0) < 30) || (ageBand === '30–44' && (item.age ?? 0) >= 30 && (item.age ?? 0) <= 44) || (ageBand === '45+' && (item.age ?? 0) >= 45)
    const matchesSalary = kind === 'sponsor' || ((!minimumSalary || (item.salary ?? 0) >= Number(minimumSalary)) && (!maximumSalary || (item.salary ?? 0) <= Number(maximumSalary)))
    return matchesText && (country === 'All countries' || item.country === country) && (category === 'All categories' || item.category === category) && matchesAge && matchesSalary
  })

  return <>
    <section aria-label="Filter listings" className="mt-9 grid gap-3 border border-white/10 bg-[#111] p-4 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:p-5">
      <label className="flex items-center gap-3 border-b border-white/10 px-2 md:border-b-0 md:border-r"><Search size={16} className="shrink-0 text-[#d6b56d]"/><span className="sr-only">Search by name or keyword</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={kind === 'sponsor' ? 'Search profiles' : 'Search roles'} className="h-11 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35" /></label>
      <label className="flex items-center gap-3 px-2"><MapPin size={15} className="shrink-0 text-[#d6b56d]"/><span className="sr-only">Filter by country</span><select value={country} onChange={(event) => setCountry(event.target.value)} className="h-11 w-full bg-[#111] text-xs text-white/75 outline-none"><option>{countries[0]}</option>{countries.slice(1).map((value) => <option key={value}>{value}</option>)}</select></label>
      <label className="flex items-center gap-3 border-t border-white/10 px-2 md:border-l md:border-t-0"><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full bg-[#111] text-xs text-white/75 outline-none"><option>{categories[0]}</option>{categories.slice(1).map((value) => <option key={value}>{value}</option>)}</select></label>
      {kind === 'sponsor' ? <label className="flex items-center gap-3 border-t border-white/10 px-2 md:border-l md:border-t-0"><span className="sr-only">Filter by age</span><select value={ageBand} onChange={(event) => setAgeBand(event.target.value)} className="h-11 w-full bg-[#111] text-xs text-white/75 outline-none"><option>Any age</option><option>18–29</option><option>30–44</option><option>45+</option></select></label> : <div className="grid grid-cols-2 gap-2 border-t border-white/10 px-2 md:border-l md:border-t-0"><label className="flex flex-col justify-center gap-1 text-[9px] text-white/40">Min salary<input type="number" min="0" value={minimumSalary} onChange={event=>setMinimumSalary(event.target.value)} aria-label="Minimum salary" className="h-7 w-full bg-transparent text-xs text-white outline-none" placeholder="Any"/></label><label className="flex flex-col justify-center gap-1 text-[9px] text-white/40">Max salary<input type="number" min="0" value={maximumSalary} onChange={event=>setMaximumSalary(event.target.value)} aria-label="Maximum salary" className="h-7 w-full bg-transparent text-xs text-white outline-none" placeholder="Any"/></label></div>}
    </section>
    <p aria-live="polite" className="mt-5 text-xs text-white/40">{filtered.length} verified {kind === 'sponsor' ? 'profiles' : 'opportunities'}</p>
    {filtered.length === 0 ? <div className="mt-5 border border-white/10 bg-[#111] px-6 py-16 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full border border-[#d6b56d]/30 text-[#d6b56d]"><Search size={19}/></span><h2 className="mt-5 font-serif text-2xl text-white">No listings match just yet</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/50">Try another search, or check back as new listings complete our verification process.</p></div> : <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((item) => <article key={item.id} className="group flex min-h-[260px] flex-col border border-white/10 bg-[#151515] p-6 transition hover:border-[#d6b56d]/50">
      <div className="flex items-start justify-between"><span className="text-[9px] uppercase tracking-[.2em] text-[#d6b56d]">{item.category}</span><BadgeCheck aria-label="Verified listing" size={17} className="text-[#d6b56d]" /></div>
      <div className="mt-7 flex items-center gap-4"><span className="grid size-12 shrink-0 place-items-center border border-[#d6b56d]/25 bg-[#0e0e0d] text-[#d6b56d]">{kind === 'sponsor' ? item.title.slice(0,1).toUpperCase() : <BriefcaseBusiness size={19}/>}</span><div className="min-w-0"><h2 className="truncate font-serif text-2xl text-white">{item.title}{kind === 'sponsor' && item.age ? `, ${item.age}` : ''}</h2><p className="mt-1 text-xs text-white/50">{kind === 'job' && item.location ? `${item.location}, ` : ''}{item.country}</p></div></div>
      <p className="mt-5 line-clamp-3 text-sm leading-6 text-white/55">{item.description}</p>
      {kind === 'job' && <p className="mt-4 text-sm text-[#f0d9a0]">{item.currency} {Number(item.salary ?? 0).toLocaleString()} <span className="text-xs text-white/45">/ {item.pay_period}</span></p>}
      <Link href={item.href} className="mt-auto flex items-center justify-between border-t border-white/10 pt-5 text-[10px] font-medium tracking-[.16em] text-white"><span>SOMA ZAIDI</span><ArrowUpRight className="text-[#d6b56d] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" size={15}/></Link>
    </article>)}</div>}
  </>
}
