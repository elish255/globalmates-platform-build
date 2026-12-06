'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ApplyAction({ kind, listingId, isLoggedIn, fee }: { kind: 'sponsor'|'job'; listingId: string; isLoggedIn: boolean; fee?: {amount:number;currency:string;enabled:boolean;description:string} }) {
  const router = useRouter()
  const [accepted, setAccepted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function apply() {
    if (!isLoggedIn) { router.push(`/login?next=${encodeURIComponent(location.pathname)}`); return }
    setBusy(true); setError('')
    try {
      const response = await fetch('/api/applications', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({kind,listingId,termsAccepted:accepted}) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Unable to apply.')
      if (result.application.payment_status === 'pending') router.push(`/payments/${result.application.id}`)
      else router.push('/dashboard?application=submitted')
      router.refresh()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to apply.'); setBusy(false) }
  }
  return <div className="border border-white/10 bg-[#151515] p-5 md:p-7">
    <p className="text-[10px] uppercase tracking-[.2em] text-[#d6b56d]">Before you continue</p>
    <h2 className="mt-3 font-serif text-2xl">Review the terms</h2>
    <p className="mt-3 text-sm leading-6 text-white/55">{kind==='sponsor' ? 'Any service fee pays only for the clearly described administrative service below. It does not buy access to a person or guarantee a relationship, marriage, sponsorship, visa, travel, or financial support.' : 'Job applications are free through GLOBALMATES. No recruitment fee is charged to applicants here. Employment, visas, and travel are not guaranteed.'}</p>
    {kind==='sponsor' && <div className="mt-4 border-l border-[#d6b56d]/60 pl-4"><p className="text-xs text-white">Administrative service fee: <span className="text-[#f0d9a0]">{fee?.enabled && fee.amount>0 ? `${fee.currency} ${fee.amount.toLocaleString()}` : 'No fee currently configured'}</span></p><p className="mt-1 text-xs leading-5 text-white/40">{fee?.enabled && fee.amount>0 ? fee.description : 'No payment is collected for this application at this time.'}</p></div>}
    <label className="mt-5 flex items-start gap-3 text-xs leading-5 text-white/60"><input type="checkbox" checked={accepted} onChange={(event)=>setAccepted(event.target.checked)} className="mt-1 accent-[#d6b56d]"/><span>I have reviewed this listing, understand the terms above, and wish to submit an application.</span></label>
    {error&&<p role="alert" className="mt-4 text-xs text-red-200">{error}</p>}
    <button disabled={!accepted||busy} onClick={apply} className="mt-5 h-12 w-full bg-[#d6b56d] text-[10px] font-semibold tracking-[.16em] text-[#080808] transition hover:bg-[#f0d9a0] disabled:cursor-not-allowed disabled:opacity-40">{busy?'SUBMITTING…':kind==='sponsor'?'CHAGUA HUYU':'APPLY NOW'}</button>
    {!isLoggedIn&&<p className="mt-3 text-center text-[10px] text-white/40">You&apos;ll be asked to log in first.</p>}
  </div>
}
