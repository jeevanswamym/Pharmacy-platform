import { Boxes, CircleAlert, PackageCheck, TimerReset, TrendingUp } from "lucide-react"
import { Card, Eyebrow, Title } from "@/components/ui/primitives"
import { appAuth } from "@/lib/app-auth"
import { getPharmacistData } from "@/lib/pharmacy-data"

export default async function PharmacistDashboardPage() {
  const user = await appAuth.currentUser()
  if (!user) return null
  const { inventory, alerts } = await getPharmacistData(user)
  const low = inventory.filter((item) => item.quantityOnHand < item.lowStockThreshold)
  const unresolved = alerts.filter((alert) => !alert.isResolved)
  return (
    <div>
      <Eyebrow>Operations overview</Eyebrow>
      <Title>Good morning, {user.fullName.split(" ")[0]}.</Title>
      <p className="mt-3 text-[var(--muted)]">Here is what needs attention across your pharmacy today.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Catalog items", value: inventory.length, icon: Boxes, note: "Tracked in inventory" },
          { label: "Units on hand", value: inventory.reduce((sum, item) => sum + item.quantityOnHand, 0), icon: PackageCheck, note: "Across active batches" },
          { label: "Low stock", value: low.length, icon: CircleAlert, note: "Below thresholds" },
          { label: "Open alerts", value: unresolved.length, icon: TimerReset, note: "Action recommended" },
        ].map((stat) => (
          <Card className="p-5" key={stat.label}>
            <div className="flex items-start justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-[var(--secondary)] text-[var(--accent)]"><stat.icon size={19} /></span>
              <TrendingUp className="text-[var(--muted)]" size={16} />
            </div>
            <p className="mt-5 text-3xl font-bold tracking-[-0.04em]">{stat.value}</p>
            <p className="mt-1 text-sm font-semibold">{stat.label}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">{stat.note}</p>
          </Card>
        ))}
      </div>
      <div className="mt-8 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--line)] p-6">
            <Title as="h2">Stock health</Title>
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted)]">Live</span>
          </div>
          <div className="divide-y divide-[var(--line)]">
            {inventory.slice(0, 6).map((item) => {
              const medicine =
  item.medicine && typeof item.medicine === "object"
    ? item.medicine
    : null
              const percent = Math.min(100, Math.round((item.quantityOnHand / Math.max(item.lowStockThreshold * 3, 1)) * 100))
              return (
                <div className="p-5" key={item.id}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold">{medicine?.brandName ?? "Medicine"}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">{medicine?.strength} · Aisle {item.aisle}</p>
                    </div>
                    <p className="text-sm font-bold">{item.quantityOnHand} units</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--secondary)]"><div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${percent}%` }} /></div>
                </div>
              )
            })}
          </div>
        </Card>
        <Card className="p-6">
          <Title as="h2">Recent alerts</Title>
          <div className="mt-5 space-y-3">
            {unresolved.slice(0, 5).map((alert) => (
              <div className="rounded-[var(--radius-sm)] bg-[var(--secondary)] p-4" key={alert.id}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--accent)]"><CircleAlert size={14} />{alert.type === "LOW_STOCK" ? "Low stock" : "Expiry"}</div>
                <p className="mt-2 text-sm font-semibold leading-6">{alert.message}</p>
              </div>
            ))}
            {!unresolved.length && <p className="rounded-[var(--radius-sm)] bg-[var(--secondary)] p-5 text-sm text-[var(--muted)]">No unresolved alerts. Your inventory is in good shape.</p>}
          </div>
        </Card>
      </div>
    </div>
  )
}
