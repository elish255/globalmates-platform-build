import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit } from '@/lib/rate-limit'

const paramsSchema = z.object({ notificationId: z.string().uuid() })

export async function PATCH(_request: NextRequest, { params }: { params: Promise<{ notificationId: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in.' }, { status: 401 })

  try {
    if (!await checkRateLimit(user.id, 'notification-read', 60, 3600)) {
      return NextResponse.json({ error: 'Please slow down.' }, { status: 429 })
    }
    const parsed = paramsSchema.safeParse(await params)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid notification.' }, { status: 400 })

    const { data: updated, error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', parsed.data.notificationId)
      .eq('user_id', user.id)
      .is('read_at', null)
      .select('id,read_at')
      .maybeSingle()

    if (error) return NextResponse.json({ error: 'Notification could not be updated.' }, { status: 500 })
    if (updated) return NextResponse.json({ notification: updated })

    const { data: existing, error: lookupError } = await supabase
      .from('notifications')
      .select('id,read_at')
      .eq('id', parsed.data.notificationId)
      .eq('user_id', user.id)
      .maybeSingle()
    if (lookupError) return NextResponse.json({ error: 'Notification could not be checked.' }, { status: 500 })
    if (!existing) return NextResponse.json({ error: 'Notification not found.' }, { status: 404 })
    return NextResponse.json({ notification: existing })
  } catch {
    return NextResponse.json({ error: 'Notification service unavailable.' }, { status: 503 })
  }
}
