import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { createHash } from 'node:crypto'

export async function checkRateLimit(subject: string, scope: string, limit = 8, windowSeconds = 300) {
  const key = createHash('sha256').update(`${scope}:${subject}`).digest('hex')
  const { data, error } = await createAdminClient().rpc('consume_rate_limit', {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  })
  if (error) throw new Error('Rate limit service unavailable.')
  return data === true
}
