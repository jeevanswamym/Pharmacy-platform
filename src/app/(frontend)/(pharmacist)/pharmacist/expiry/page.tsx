import { CalendarClock, PackageOpen } from "lucide-react"
import { Badge, Card, Eyebrow, Title } from "@/components/ui/primitives"
import { appAuth } from "@/lib/app-auth"
import { getPharmacistData } from "@/lib/pharmacy-data"

export default async function ExpiryPage() {
  const user = await appAuth.currentUser()
  if (!user) return null
  const { alerts } = await getPharmacistData(user)
  const expiry = alerts.filter((alert) => alert.type === "EXPIRY")
  return (
    <div>
      <Eyebrow>Batch assurance</Eyebrow><Title>Expiry watch</Title>
      <p className="mt-3 text-[var(--muted)]">Batches within the 30-day attention window appear here automatically.</p>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {expiry.map((alert) => {
          const batch = typeof alert.batch === "object" ? alert.batch : null
          const inventory = typeof alert.inventory === "object" ? alert.inventory : null
          const medicine = inventory && typeof inventory.medicine === "object" ? inventory.medicine : null
          return (
            <Card className="p-6" key={alert.id}>
              <div className="flex items-start justify-between gap-3"><span className="grid size-11 place-items-center rounded-xl bg-amber-100 text-amber-800"><CalendarClock size={20} /></span><Badge tone={alert.isResolved ? "neutral" : "warning"}>{alert.isResolved ? "Resolved" : "Review now"}</Badge></div>
              <Title as="h2" className="mt-5">{medicine?.brandName ?? "Expiring batch"}</Title>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{alert.message}</p>
              <div className="mt-5 flex items-center gap-4 rounded-[var(--radius-sm)] bg-[var(--secondary)] p-4 text-sm"><PackageOpen size={18} /><span><strong>{batch?.quantity ?? "—"}</strong> units · Batch {batch?.batchNumber ?? "—"}</span></div>
            </Card>
          )
        })}
        {!expiry.length && <Card className="p-12 text-center lg:col-span-2"><CalendarClock className="mx-auto text-[var(--muted)]" size={34} /><Title as="h2" className="mt-4">No near-expiry batches</Title><p className="mt-2 text-sm text-[var(--muted)]">The next 30 days are clear.</p></Card>}
      </div>
    </div>
  )
}
