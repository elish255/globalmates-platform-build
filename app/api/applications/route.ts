import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkRateLimit } from '@/lib/rate-limit'

const schema = z.object({ kind: z.enum(['sponsor','job']), listingId: z.string().uuid(), termsAccepted: z.literal(true) })

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Please log in to continue.' }, { status: 401 })
  try {
    if (!await checkRateLimit(user.id, 'application-create', 8, 3600)) return NextResponse.json({ error: 'Too many applications. Please try again later.' }, { status: 429 })
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) return NextResponse.json({ error: 'Review the application details and accept the terms to continue.' }, { status: 400 })
    const { kind, listingId } = parsed.data
    const { data: profile } = await supabase.from('profiles').select('is_suspended,adult_confirmed').eq('id', user.id).maybeSingle()
    if (!profile || profile.is_suspended || !profile.adult_confirmed) return NextResponse.json({ error: 'This account cannot submit applications. Confirm your account is for an adult aged 18 or older.' }, { status: 403 })
    let sponsorFee = { amount: 0, currency: 'TZS', enabled: false, description: '' }
    if (kind === 'sponsor') {
      const { data: listing } = await supabase.from('sponsors').select('id').eq('id', listingId).eq('is_published', true).eq('is_verified', true).eq('is_demo', false).maybeSingle()
      if (!listing) return NextResponse.json({ error: 'This profile is not available.' }, { status: 404 })
      const { data: fee } = await supabase.from('site_settings').select('value').eq('key', 'sponsor_service_fee').maybeSingle()
      if (fee?.value && typeof fee.value === 'object') sponsorFee = { ...sponsorFee, ...(fee.value as Partial<typeof sponsorFee>) }
    } else {
      const { data: listing } = await supabase.from('jobs').select('id').eq('id', listingId).eq('is_published', true).eq('is_verified', true).eq('employer_verified', true).eq('is_demo', false).maybeSingle()
      if (!listing) return NextResponse.json({ error: 'This job is not available.' }, { status: 404 })
    }
    const insert = { user_id: user.id, sponsor_id: kind === 'sponsor' ? listingId : null, job_id: kind === 'job' ? listingId : null, terms_accepted_at: new Date().toISOString(), status: kind === 'sponsor' && sponsorFee.enabled && sponsorFee.amount > 0 ? 'payment_pending' : 'pending', payment_status: kind === 'sponsor' && sponsorFee.enabled && sponsorFee.amount > 0 ? 'pending' : 'not_required' }
    const { data: application, error } = await createAdminClient().from('applications').insert(insert).select('id,status,payment_status').single()
    if (error) {
      if (error.code === '23505') return NextResponse.json({ error: 'You have already applied to this listing.' }, { status: 409 })
      return NextResponse.json({ error: 'Your application could not be saved. Please try again.' }, { status: 500 })
    }
    return NextResponse.json({ application, fee: kind === 'sponsor' ? sponsorFee : null }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'The application service is temporarily unavailable.' }, { status: 503 })
  }
}
