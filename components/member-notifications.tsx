'use client'

import { useState } from 'react'

type Notification = { id: string; title: string; body: string; created_at: string; read_at: string | null }

export function MemberNotifications({ notifications }: { notifications: Notification[] }) {
  const [items, setItems] = useState(notifications)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function markRead(id: string) {
    setBusyId(id)
    setError('')
    try {
      const response = await fetch(`/api/notifications/${id}`, { method: 'PATCH' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error ?? 'Notification could not be updated.')
      setItems(current => current.map(item => item.id === id ? { ...item, read_at: result.notification.read_at } : item))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Notification could not be updated.')
    } finally {
      setBusyId(null)
    }
  }

  return <section aria-labelledby="notifications-heading">
    <h2 id="notifications-heading" className="font-serif text-2xl">Notifications</h2>
    {error && <p role="alert" className="mt-3 text-xs text-red-200">{error}</p>}
    <div className="mt-4 flex flex-col gap-3">
      {items.length ? items.map(notification => <article key={notification.id} className="border border-white/10 bg-[#151515] p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium">{notification.title}</p>
          {!notification.read_at && <button type="button" disabled={busyId === notification.id} onClick={() => void markRead(notification.id)} className="shrink-0 text-[10px] text-[#d6b56d] underline underline-offset-4 disabled:opacity-50" aria-label={`Mark ${notification.title} as read`}>
            {busyId === notification.id ? 'SAVING…' : 'MARK READ'}
          </button>}
        </div>
        <p className="mt-2 text-xs leading-5 text-white/50">{notification.body}</p>
      </article>) : <p className="text-xs text-white/40">You&apos;re all caught up.</p>}
    </div>
  </section>
}
