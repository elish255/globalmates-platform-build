'use client'

import { useState, type FormEvent } from 'react'
import { createClient } from '@/lib/supabase/client'

export function PasswordRecovery() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true)
    const phone = String(new FormData(event.currentTarget).get('phone') ?? '').trim()
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) { setError('Enter your phone number in international format.'); setBusy(false); return }
    const { error: authError } = await createClient().auth.signInWithOtp({ phone, options: { shouldCreateUser: false, channel: 'sms' } })
    setBusy(false)
    if (authError) setError('We could not send a recovery code. Confirm SMS authentication is enabled, then try again.')
    else setSent(true)
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true)
    const form = new FormData(event.currentTarget)
    const phone = String(form.get('phone') ?? '').trim(); const token = String(form.get('token') ?? '').trim()
    const password = String(form.get('password') ?? ''); const confirm = String(form.get('confirm') ?? '')
    if (password.length < 8 || password !== confirm) { setError(password !== confirm ? 'Your passwords do not match.' : 'Use a password with at least 8 characters.'); setBusy(false); return }
    const supabase = createClient()
    const { error: verifyError } = await supabase.auth.verifyOtp({ phone, token, type: 'recovery' })
    if (verifyError) { setError('That recovery code is invalid or expired. Request a new one.'); setBusy(false); return }
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (updateError) setError('We could not update your password. Please try again.')
    else setDone(true)
  }

  if (done) return <p role="status" className="border border-[#d6b56d]/30 p-5 text-sm leading-6 text-white/70">Your password has been updated. You can now <a className="text-[#f0d9a0] underline" href="/login">log in</a>.</p>
  if (!sent) return <form onSubmit={requestCode} className="flex flex-col gap-4"><label className="flex flex-col gap-2 text-xs text-white/65">Phone number<input name="phone" type="tel" required pattern="\+[1-9][0-9]{7,14}" placeholder="+255712345678" className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none focus:border-[#d6b56d]" /></label>{error&&<p role="alert" className="text-xs text-red-200">{error}</p>}<button disabled={busy} className="h-12 bg-[#d6b56d] text-[10px] font-semibold tracking-[.16em] text-[#080808] disabled:opacity-50">{busy?'SENDING…':'SEND RECOVERY CODE'}</button></form>
  return <form onSubmit={updatePassword} className="flex flex-col gap-4"><p className="text-xs leading-5 text-white/50">Enter the SMS code and choose a new password.</p><label className="flex flex-col gap-2 text-xs text-white/65">Phone number<input name="phone" type="tel" required pattern="\+[1-9][0-9]{7,14}" placeholder="+255712345678" className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none focus:border-[#d6b56d]" /></label><label className="flex flex-col gap-2 text-xs text-white/65">Recovery code<input name="token" inputMode="numeric" required className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none focus:border-[#d6b56d]" /></label><label className="flex flex-col gap-2 text-xs text-white/65">New password<input name="password" type="password" minLength={8} required className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none focus:border-[#d6b56d]" /></label><label className="flex flex-col gap-2 text-xs text-white/65">Confirm password<input name="confirm" type="password" minLength={8} required className="h-12 border border-white/15 bg-[#0b0b0b] px-4 text-sm text-white outline-none focus:border-[#d6b56d]" /></label>{error&&<p role="alert" className="text-xs text-red-200">{error}</p>}<button disabled={busy} className="h-12 bg-[#d6b56d] text-[10px] font-semibold tracking-[.16em] text-[#080808] disabled:opacity-50">{busy?'UPDATING…':'UPDATE PASSWORD'}</button></form>
}
