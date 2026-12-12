import { ArrowRight, BadgeCheck, Boxes, MapPin, ShieldCheck, Sparkles } from "lucide-react"
import Brand from "@/components/Brand"
import { Badge, ButtonLink, Card, Eyebrow, Title } from "@/components/ui/primitives"

export default function HomePage() {
  return (
    <div className="theme-customer relative min-h-screen overflow-hidden bg-[var(--background)] text-[var(--text)]">
      <div className="ambient-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -left-40 top-10 size-[34rem] rounded-full bg-[var(--primary)] opacity-30 blur-3xl" />
      <div className="pointer-events-none absolute -right-48 top-64 size-[38rem] rounded-full bg-[var(--secondary)] opacity-80 blur-3xl" />
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Brand />
        <div className="flex items-center gap-2">
          <ButtonLink href="/login/pharmacist" variant="ghost">Pharmacist sign in</ButtonLink>
          <ButtonLink className="hidden sm:inline-flex" href="/login/customer">Customer access <ArrowRight size={16} /></ButtonLink>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Badge><Sparkles className="mr-1.5" size={13} /> Live pharmacy intelligence</Badge>
            <Eyebrow>Care, located faster</Eyebrow>
            <Title className="mt-5 max-w-3xl text-[clamp(2.8rem,7vw,5.9rem)] leading-[0.94]">
              Find the medicine you need, without the uncertainty.
            </Title>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--muted)] sm:text-xl">
              LumaRx connects customers to verified stock nearby while giving pharmacy teams a calm, precise command center for every batch.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/customer/dashboard">Search nearby stock <ArrowRight size={17} /></ButtonLink>
              <ButtonLink href="/login/pharmacist" variant="secondary">Open pharmacy workspace</ButtonLink>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[var(--muted)]">
              <span className="flex items-center gap-2"><BadgeCheck className="text-[var(--accent)]" size={17} />Verified availability</span>
              <span className="flex items-center gap-2"><ShieldCheck className="text-[var(--accent)]" size={17} />Privacy-first accounts</span>
              <span className="flex items-center gap-2"><MapPin className="text-[var(--accent)]" size={17} />Nearby discovery</span>
            </div>
          </div>

          <Card className="relative overflow-hidden p-5 sm:p-7">
            <div className="map-canvas relative aspect-[4/3] overflow-hidden rounded-[var(--radius)] border border-[var(--line)]">
              <span className="absolute left-[25%] top-[54%] grid size-12 place-items-center rounded-full bg-[var(--accent)] text-white shadow-xl ring-8 ring-white/50"><MapPin size={21} /></span>
              <span className="absolute right-[20%] top-[20%] grid size-10 place-items-center rounded-full bg-white text-[var(--accent)] shadow-lg"><MapPin size={18} /></span>
              <div className="absolute inset-x-4 bottom-4 rounded-[var(--radius-sm)] border border-white/70 bg-white/90 p-4 shadow-xl backdrop-blur-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Greenline Community Pharmacy</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">0.8 km away · Open until 9 PM</p>
                  </div>
                  <Badge tone="success">In stock</Badge>
                </div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                ["3", "pharmacies"],
                ["10", "medicines"],
                ["Live", "stock status"],
              ].map(([value, label]) => (
                <div className="rounded-[var(--radius-sm)] bg-[var(--secondary)] p-4" key={label}>
                  <p className="text-xl font-bold">{value}</p>
                  <p className="mt-1 text-xs font-semibold text-[var(--muted)]">{label}</p>
                </div>
              ))}
            </div>
            <span className="absolute -right-7 -top-7 grid size-24 place-items-center rounded-full bg-[var(--primary)] text-[var(--accent)] opacity-90"><Boxes size={30} /></span>
          </Card>
        </div>
      </main>
    </div>
  )
}
