"use server"

import { redirect } from "next/navigation"
import { appAuth } from "@/lib/app-auth"
import { getPayloadClient } from "@/lib/payload"

export type AuthState = {
  error?: string
}

const readCredentials = (formData: FormData) => {
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const password = String(formData.get("password") ?? "")
  if (!email || !email.includes("@")) throw new Error("Enter a valid email address.")
  if (password.length < 8) throw new Error("Password must be at least 8 characters.")
  return { email, password }
}

export async function login(
  expectedRole: "customer" | "pharmacist",
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  try {
    const { email, password } = readCredentials(formData)
    const user = await appAuth.login(email, password)
    if (user.role !== expectedRole) {
      await appAuth.logout()
      return { error: `This account is not registered as a ${expectedRole}.` }
    }
  } catch (error) {
    return {
      error: error instanceof Error && error.message.includes("Enter")
        ? error.message
        : "Email or password is incorrect.",
    }
  }

  redirect(expectedRole === "customer" ? "/customer/dashboard" : "/pharmacist/dashboard")
}

export async function registerCustomer(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  try {
    const { email, password } = readCredentials(formData)
    const fullName = String(formData.get("fullName") ?? "").trim()
    if (fullName.length < 2) return { error: "Enter your full name." }

    const payload = await getPayloadClient()
    await payload.create({
      collection: "users",
      draft: false,
      overrideAccess: false,
      data: { email, password, fullName, role: "customer" },
    })
    await appAuth.login(email, password)
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    return { error: message.includes("unique") ? "An account with this email already exists." : "We could not create your account." }
  }

  redirect("/customer/dashboard")
}

export async function logout() {
  await appAuth.logout()
  redirect("/")
}
