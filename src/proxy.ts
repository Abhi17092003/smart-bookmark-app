import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

const isLoginPage = request.nextUrl.pathname.startsWith('/login')
const isAuthCallback = request.nextUrl.pathname.startsWith('/auth')

// 1. Agar session nahi hai aur user login ya callback page par NAHI hai -> Login par bhejo
if (!session && !isLoginPage && !isAuthCallback) {
  return NextResponse.redirect(new URL('/login', request.url))
}

// 2. Agar session HAI aur user login page par jana chahta hai -> Dashboard (/) par bhejo
if (session && isLoginPage) {
  return NextResponse.redirect(new URL('/', request.url))
}

return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api routes (imp for auth)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}