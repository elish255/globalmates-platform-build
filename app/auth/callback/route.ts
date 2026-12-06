import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const next = request.nextUrl.searchParams.get('next') ?? '/'
  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const destination = new URL(next, request.url)
      const safePath = next.startsWith('/') && !next.startsWith('//') && destination.origin === new URL(request.url).origin
        ? `${destination.pathname}${destination.search}${destination.hash}`
        : '/'
      return NextResponse.redirect(new URL(safePath, request.url))
    }
  }
  return NextResponse.redirect(new URL('/auth/error', request.url))
}
