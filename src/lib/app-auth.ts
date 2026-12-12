import "server-only"

import { cookies } from "next/headers"

import { getPayloadClient } from "@/lib/payload"

import type { User } from "@/payload-types"

const SESSION_COOKIE = "app-session"

export function createAppAuth(collection: "users") {
  return {
    async currentUser(): Promise<User | null> {
      const token = (await cookies()).get(SESSION_COOKIE)?.value
      if (!token) return null

      const authHeaders = new Headers({
        Authorization: `Bearer ${token}`,
        DisableAutologin: "true",
      })

      const payload = await getPayloadClient()
      const { user } = await payload.auth({ headers: authHeaders })

      if (!user || user.collection !== collection) return null

      return user as User
    },

    async login(email: string, password: string): Promise<User> {
      const payload = await getPayloadClient()

      const result = await payload.login({
        collection,
        data: { email, password },
      })

      if (!result.token || !result.user || result.user.collection !== collection) {
        throw new Error("Unable to create a secure session.")
      }

      const cookieStore = await cookies()
      const isProduction = process.env.NODE_ENV === "production"

      cookieStore.set(SESSION_COOKIE, result.token, {
        httpOnly: true,
        sameSite: "lax",
        secure: isProduction,
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      })

      return result.user as User
    },

    async logout() {
      const cookieStore = await cookies()
      cookieStore.delete(SESSION_COOKIE)
    },
  }
}

export const appAuth = createAppAuth("users")
