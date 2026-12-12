import { ArrowLeft, HeartPulse } from "lucide-react"
import Link from "next/link"
import AuthForm from "@/components/AuthForm"
import Brand from "@/components/Brand"
import { Card, Eyebrow, Title } from "@/components/ui/primitives"

export default function CustomerLoginPage() {
  return (
    <main className="theme-customer relative grid min-h-screen bg-[var(--background)] lg:grid-cols-2">
      <div className="ambient-grid pointer-events-none absolute inset-0 opacity-60" />
      <section className="relative z-10 flex min-h-screen flex-col p-6 sm:p-10">
        <Brand />
        <div className="my-auto mx-auto w-full max-w-md py-14">
          <Link className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)]" href="/"><ArrowLeft size={16} />Back to home</Link>
          <Eyebrow>Glacier Mint customer access</Eyebrow>
          <Title>Welcome to calmer care.</Title>
          <p className="mt-4 leading-7 text-[var(--muted)]">Sign in to continue your medicine search, or create a secure customer account in seconds.</p>
          <AuthForm role="customer" />
        </div>
      </section>
      <section className="theme-customer relative hidden overflow-hidden bg-[var(--accent)] p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-[var(--primary)] opacity-40 blur-3xl" />
        <Card className="relative border-white/20 bg-white/10 p-8 text-white shadow-2xl">
          <HeartPulse className="mb-8" size={38} />
          <p className="text-3xl font-bold leading-tight tracking-[-0.04em]">“I found my prescription before leaving home. That peace of mind matters.”</p>
          <p className="mt-8 text-sm font-semibold text-white/80">Trusted inventory signals, refreshed across the network.</p>
        </Card>
      </section>
    </main>
  )
}
