"use client"

import { useActionState, useState } from "react"
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react"
import { login, registerCustomer, type AuthState } from "@/app/(frontend)/auth/actions"
import { Button, Input } from "@/components/ui/primitives"

const initialState: AuthState = {}

export default function AuthForm({ role }: { role: "customer" | "pharmacist" }) {
  const [isRegistering, setIsRegistering] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const loginAction = login.bind(null, role)
  const action = role === "customer" && isRegistering ? registerCustomer : loginAction
  const [state, formAction, pending] = useActionState(action, initialState)

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {isRegistering && (
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[var(--text)]">Full name</span>
          <span className="relative block">
            <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
            <Input autoComplete="name" className="pl-11" name="fullName" placeholder="Alex Morgan" required />
          </span>
        </label>
      )}
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-[var(--text)]">Email address</span>
        <span className="relative block">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
          <Input autoComplete="email" className="pl-11" inputMode="email" name="email" placeholder="you@example.com" required type="text" />
        </span>
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-[var(--text)]">Password</span>
        <span className="relative block">
          <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} />
          <Input autoComplete={isRegistering ? "new-password" : "current-password"} className="pl-11 pr-12" minLength={8} name="password" required type={showPassword ? "text" : "password"} />
          <Button aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 min-h-0 -translate-y-1/2 p-2 shadow-none" onClick={() => setShowPassword((value) => !value)} type="button" variant="ghost">
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </Button>
        </span>
      </label>
      {state.error && <p className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700" role="alert">{state.error}</p>}
      <Button className="w-full" disabled={pending} type="submit">
        {pending ? "Securing your session…" : isRegistering ? "Create customer account" : `Continue as ${role}`}
        {!pending && <ArrowRight aria-hidden size={17} />}
      </Button>
      {role === "customer" && (
        <Button className="mx-auto flex min-h-0 py-1 text-[var(--accent)] hover:bg-transparent hover:underline" onClick={() => setIsRegistering((value) => !value)} type="button" variant="ghost">
          {isRegistering ? "Already have an account? Sign in" : "New to LumaRx? Create an account"}
        </Button>
      )}
    </form>
  )
}
