import Link from 'next/link'
import { ArrowUpRight, Globe2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { signOutAction } from '@/app/actions/auth'

export async function SiteHeader() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isAdmin = user ? (await supabase.rpc('is_globalmates_admin')).data === true : false

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080808]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10">
        <Link href="/" className="group flex items-center gap-3" aria-label="GlobalMates home">
          <span className="grid size-9 place-items-center rounded-full border border-[#d6b56d]/50 text-[#d6b56d]"><Globe2 size={19} strokeWidth={1.5} /></span>
          <span className="leading-none"><span className="block text-[15px] font-semibold tracking-[.2em]">GLOBALMATES</span><span className="mt-1 block text-[9px] tracking-[.18em] text-[#a7a7a7]">CONNECTIONS BEYOND BORDERS</span></span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
          <Link className="text-xs tracking-wide text-white/75 transition hover:text-[#f0d9a0]" href="/">Home</Link>
          <Link className="text-xs tracking-wide text-white/75 transition hover:text-[#f0d9a0]" href="/sponsors">Pata Sponsor</Link>
          <Link className="text-xs tracking-wide text-white/75 transition hover:text-[#f0d9a0]" href="/jobs">Pata Kazi Ulaya</Link>
          <Link className="text-xs tracking-wide text-white/75 transition hover:text-[#f0d9a0]" href="/safety">Our promise</Link>
        </nav>
        <div className="flex items-center gap-3">
          {user ? <>
            {isAdmin && <Link href="/admin" className="hidden text-xs text-[#d6b56d] md:block">Admin</Link>}
            <Link href="/dashboard" className="rounded-full border border-white/15 px-4 py-2 text-xs text-white transition hover:border-[#d6b56d]">My account</Link>
            <form action={signOutAction} className="hidden sm:block"><button className="px-2 py-2 text-xs text-white/55 hover:text-white" type="submit">Log out</button></form>
          </> : <>
            <Link href="/login" className="hidden text-xs tracking-wide text-white/75 transition hover:text-[#f0d9a0] sm:block">Log in</Link>
            <Link href="/register" className="flex items-center gap-2 rounded-full bg-[#d6b56d] px-4 py-2.5 text-xs font-semibold text-[#080808] transition hover:bg-[#f0d9a0]">Join GLOBALMATES <ArrowUpRight size={14} /></Link>
          </>}
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex gap-6 overflow-x-auto border-t border-white/5 px-5 py-3 lg:hidden">
        <Link className="shrink-0 text-[11px] text-white/65" href="/">Home</Link><Link className="shrink-0 text-[11px] text-white/65" href="/sponsors">Pata Sponsor</Link><Link className="shrink-0 text-[11px] text-white/65" href="/jobs">Pata Kazi Ulaya</Link><Link className="shrink-0 text-[11px] text-white/65" href="/safety">Safety</Link>
      </nav>
    </header>
  )
}
