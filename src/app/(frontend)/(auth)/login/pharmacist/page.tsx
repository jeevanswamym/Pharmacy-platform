import { ArrowLeft, Fingerprint, ShieldCheck } from "lucide-react"
import Link from "next/link"
import AuthForm from "@/components/AuthForm"
import Brand from "@/components/Brand"
import { Badge, Card, Eyebrow, Title } from "@/components/ui/primitives"

export default function PharmacistLoginPage() {
  return (
    <main className="theme-pharmacist relative grid min-h-screen bg-[var(--background)] lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative hidden overflow-hidden bg-[var(--text)] p-12 text-white lg:flex lg:flex-col">
        <Brand />
        <div className="my-auto">
          <Badge tone="warning"><ShieldCheck className="mr-1.5" size={13} /> Protected staff portal</Badge>
          <p className="mt-8 max-w-xl text-5xl font-bold leading-[1.02] tracking-[-0.05em]">Every batch. Every alert. One composed workspace.</p>
          <p className="mt-6 max-w-lg leading-7 text-white/65">Built for long shifts and high-stakes accuracy, with clear inventory signals and action-first alerting.</p>
        </div>
        <div className="flex items-center gap-3 text-sm font-semibold text-white/65"><Fingerprint size={20} />Role-scoped secure session</div>
      </section>
      <section className="relative z-10 flex min-h-screen flex-col p-6 sm:p-10">
        <div className="lg:hidden"><Brand /></div>
        <div className="my-auto mx-auto w-full max-w-md py-14">
          <Link className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)]" href="/"><ArrowLeft size={16} />Back to home</Link>
          <Eyebrow>Warm Porcelain staff access</Eyebrow>
          <Title>Welcome back to your pharmacy.</Title>
          <p className="mt-4 leading-7 text-[var(--muted)]">Use your licensed pharmacist account to access live stock, batches, and alerts.</p>
          <Card className="mt-8 p-5">
            <AuthForm role="pharmacist" />
          </Card>
        </div>
      </section>
    </main>
  )
}
