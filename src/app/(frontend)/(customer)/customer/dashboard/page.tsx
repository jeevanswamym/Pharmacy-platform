import { ArrowRight, MapPin, Pill, ScanSearch, ShieldCheck } from "lucide-react"
import SearchBar from "@/components/SearchBar"
import { Badge, ButtonLink, Card, Eyebrow, Title } from "@/components/ui/primitives"
import { getCustomerOverview } from "@/lib/pharmacy-data"

export default async function CustomerDashboardPage() {
  const stats = await getCustomerOverview()
  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <Eyebrow>Good health starts with clarity</Eyebrow>
          <Title>What can we help you find?</Title>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">Search verified medicine availability across nearby independent pharmacies.</p>
        </div>
        <Badge tone="success"><span className="mr-2 size-2 rounded-full bg-emerald-600" />Network live</Badge>
      </div>
      <div className="mt-8"><SearchBar /></div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active pharmacies", value: stats.pharmacies, icon: MapPin, detail: "Verified nearby locations" },
          { label: "Medicine catalog", value: stats.medicines, icon: Pill, detail: "Brand and generic options" },
          { label: "Available listings", value: stats.available, icon: ShieldCheck, detail: "Stock above zero now" },
        ].map((stat) => (
          <Card className="p-5 transition hover:-translate-y-1" key={stat.label}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-[var(--muted)]">{stat.label}</p>
                <p className="mt-3 text-4xl font-bold tracking-[-0.05em]">{stat.value}</p>
              </div>
              <span className="grid size-11 place-items-center rounded-xl bg-[var(--secondary)] text-[var(--accent)]"><stat.icon size={20} /></span>
            </div>
            <p className="mt-4 text-xs font-medium text-[var(--muted)]">{stat.detail}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="overflow-hidden">
          <div className="map-canvas min-h-64 p-6">
            <div className="max-w-sm rounded-[var(--radius)] border border-white/70 bg-white/85 p-6 shadow-xl backdrop-blur-xl">
              <ScanSearch className="mb-5 text-[var(--accent)]" size={27} />
              <Title as="h2">Explore the live pharmacy map</Title>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Compare nearby options and see which locations have medicine available now.</p>
              <ButtonLink className="mt-6" href="/customer/map">Open nearby map <ArrowRight size={16} /></ButtonLink>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <Eyebrow>Search tips</Eyebrow>
          <Title as="h2">Get a precise match</Title>
          <div className="mt-6 space-y-5">
            {[
              ["01", "Try the brand or generic name"],
              ["02", "Check strength and dosage form"],
              ["03", "Call the pharmacy before traveling"],
            ].map(([number, tip]) => (
              <div className="flex items-center gap-4" key={number}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--secondary)] text-xs font-bold text-[var(--accent)]">{number}</span>
                <p className="text-sm font-semibold">{tip}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
