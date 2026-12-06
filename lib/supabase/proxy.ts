import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const protectedPages = ['/account', '/dashboard', '/admin', '/payments']
const protectedApis = ['/api/admin', '/api/applications', '/api/payments', '/api/reports', '/api/notifications']

function matchesPath(pathname: string, prefixes: string[]) {
  return prefixes.some(prefix => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

function copyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach(cookie => to.cookies.set(cookie))
  return to
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) return response

  const supabase = createServerClient(url, key, {
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  const { data: { user } } = await supabase.auth.getUser()
  const pathname = request.nextUrl.pathname
  const protectedPage = matchesPath(pathname, protectedPages)
  const protectedApi = matchesPath(pathname, protectedApis)

  if (user && (protectedPage || protectedApi)) {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('is_suspended')
      .eq('id', user.id)
      .maybeSingle()

    if (error) return response
    if (profile?.is_suspended) {
      if (protectedApi) {
        return copyCookies(response, NextResponse.json({ error: 'This account is suspended.' }, { status: 403 }))
      }
      const destination = request.nextUrl.clone()
      destination.pathname = '/suspended'
      destination.search = ''
      return copyCookies(response, NextResponse.redirect(destination))
    }
  }

  return response
}
