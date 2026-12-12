import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

export function GET(request: NextRequest) {
  const logoutRedirect = new URL('/', request.nextUrl.origin).toString()

  redirect(
    `/api/admins/sso/logout?redirect=${encodeURIComponent(logoutRedirect)}`
  )
}
