'use client'

import Link from 'next/link'
import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const countries = ['Argentina','Australia','Austria','Bangladesh','Belgium','Botswana','Brazil','Canada','China','Denmark','Egypt','Ethiopia','Finland','France','Germany','Ghana','India','Indonesia','Ireland','Italy','Japan','Kenya','Malaysia','Mexico','Netherlands','New Zealand','Nigeria','Norway','Pakistan','Philippines','Poland','Portugal','Rwanda','Saudi Arabia','Singapore','South Africa','South Korea','Spain','Sweden','Switzerland','Tanzania','Thailand','Uganda','United Arab Emirates','United Kingdom','United States','Vietnam','Zambia','Zimbabwe']

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [complete, setComplete] = useState(false)
  const [confirmationPhone, setConfirmationPhone] = useState('')

  async function confirmPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const token = String(new FormData(event.currentTarget).get('token') ?? '').trim()
    const { error: verifyError } = await createClient().auth.verifyOtp({ phone: confirmationPhone, token, type: 'sms' })
    setBusy(false)
    if (verifyError) { setError('That confirmation code is invalid or expired. Request a new code from the sign-in screen.'); return }
    router.push('/')
    router.refresh()
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const phone = String(form.get('phone') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const supabase = createClient()
    try {
      if (mode === 'register') {
        const fullName = String(form.get('full_name') ?? '').trim()
        const country = String(form.get('country') ?? '').trim()
        if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new Error('Enter your phone number in international format, for example +255712345678.')
        if (password.length < 8) throw new Error('Use a password with at least 8 characters.')
        if (password !== form.get('confirm_password')) throw new Error('Your passwords do not match.')
        if (form.get('adult') !== 'on' || form.get('terms') !== 'on') throw new Error('Confirm you are 18 or older and accept the Terms and Privacy Policy.')
        const { data, error: authError } = await supabase.auth.signUp({
          phone, password,
          options: {
            data: { full_name: fullName, phone, country, adult_confirmed: true },
          },
        })
        if (authError) {
          const text = authError.message.toLowerCase()
          if (text.includes('rate') || text.includes('too many')) throw new Error('Too many attempts. Wait a little before trying again.')
          throw new Error('We could not create your account. Check your phone number and try again shortly.')
        }
        if (data.session) { router.push('/'); router.refresh() }
        else { setConfirmationPhone(phone); setComplete(true) }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ phone, password })
        if (authError) {
          const text = authError.message.toLowerCase()
          if (text.includes('invalid login') || text.includes('credentials')) throw new Error('Invalid phone number or password.')
          throw new Error('We could not sign you in. Check your details or try again shortly.')
        }
        router.push('/dashboard')
        router.refresh()
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (complete) return <div className="border border-[#d6b56d]/30 bg-[#151515] p-6"><h2 className="font-serif text-2xl">Check your phone</h2><p className="mt-3 text-sm leading-6 text-white/60">Enter the SMS confirmation code sent to {confirmationPhone} to finish creating your account.</p><form onSubmit={confirmPhone} className="mt-5 flex flex-col gap-4"><label className="flex flex-col gap-2 text-xs text-white/65">Confirmation code<input name="token" inputMode="numeric" autoComplete="one-time-code" required className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none focus:border-[#d6b56d]" /></label>{error&&<p role="alert" className="text-xs text-red-200">{error}</p>}<button disabled={busy} className="h-12 bg-[#d6b56d] text-[10px] font-semibold tracking-[.16em] text-[#080808] disabled:opacity-50">{busy?'VERIFYING…':'VERIFY PHONE NUMBER'}</button></form><Link href="/" className="mt-5 inline-block text-sm text-[#d6b56d]">Return home</Link></div>

  return <form onSubmit={submit} className="flex flex-col gap-4">
    {mode === 'register' && <>
      <label className="flex flex-col gap-2 text-xs text-white/65">Full name<input name="full_name" required minLength={2} maxLength={120} autoComplete="name" className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none transition focus:border-[#d6b56d]" /></label>
      <label className="flex flex-col gap-2 text-xs text-white/65">Country of origin<input name="country" list="globalmates-countries" required autoComplete="country-name" className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none transition focus:border-[#d6b56d]" placeholder="Search or enter a country" /><datalist id="globalmates-countries">{countries.map(country=><option key={country} value={country}/>)}</datalist></label>
    </>}
    <label className="flex flex-col gap-2 text-xs text-white/65">Phone number<input name="phone" type="tel" required autoComplete="tel" placeholder="+255712345678" pattern="\+[1-9][0-9]{7,14}" title="Use international format, for example +255712345678" className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none transition focus:border-[#d6b56d]" /><span className="text-[10px] text-white/35">Include your country calling code.</span></label>
    <label className="flex flex-col gap-2 text-xs text-white/65">Password<input name="password" type="password" required minLength={8} autoComplete={mode==='register'?'new-password':'current-password'} className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none transition focus:border-[#d6b56d]" /></label>
    {mode === 'register' && <label className="flex flex-col gap-2 text-xs text-white/65">Confirm password<input name="confirm_password" type="password" required minLength={8} autoComplete="new-password" className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none transition focus:border-[#d6b56d]" /></label>}
    {mode === 'register' && <div className="flex flex-col gap-3 border-y border-white/10 py-4"><label className="flex items-start gap-3 text-xs leading-5 text-white/65"><input type="checkbox" name="adult" required className="mt-1 accent-[#d6b56d]"/><span>I confirm I am 18 years of age or older.</span></label><label className="flex items-start gap-3 text-xs leading-5 text-white/65"><input type="checkbox" name="terms" required className="mt-1 accent-[#d6b56d]"/><span>I accept the <Link className="text-[#f0d9a0] underline" href="/terms">Terms</Link> and <Link className="text-[#f0d9a0] underline" href="/privacy">Privacy Policy</Link>.</span></label></div>}
    {error && <p role="alert" className="border border-red-400/30 bg-red-950/20 p-3 text-xs leading-5 text-red-200">{error}</p>}
    <button disabled={busy} className="mt-2 inline-flex h-12 items-center justify-center bg-[#d6b56d] px-6 text-[10px] font-semibold tracking-[.16em] text-[#080808] transition hover:bg-[#f0d9a0] disabled:cursor-wait disabled:opacity-50">{busy ? 'PLEASE WAIT…' : mode==='register'?'CREATE ACCOUNT':'LOG IN'}</button>
    {mode==='login' && <Link href="/forgot-password" className="self-center text-xs text-white/50 underline underline-offset-4 hover:text-white">Forgot your password?</Link>}
  </form>
}
