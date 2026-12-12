import { AlertTriangle, CheckCircle2 } from "lucide-react"
import { Badge, Card, Eyebrow, Title } from "@/components/ui/primitives"
import { appAuth } from "@/lib/app-auth"
import { getPharmacistData } from "@/lib/pharmacy-data"

export default async function AlertsPage() {
  const user = await appAuth.currentUser()
  if (!user) return null
  const { alerts } = await getPharmacistData(user)
  const lowStock = alerts.filter((alert) => alert.type === "LOW_STOCK")
  return (
    <div>
      <Eyebrow>Replenishment queue</Eyebrow><Title>Low-stock alerts</Title>
      <p className="mt-3 text-[var(--muted)]">Prioritized inventory signals based on each medicine’s threshold.</p>
      <div className="mt-8 space-y-3">
        {lowStock.map((alert) => {
          const inventory = typeof alert.inventory === "object" ? alert.inventory : null
          const medicine = inventory && typeof inventory.medicine === "object" ? inventory.medicine : null
          return (
            <Card className="p-5 sm:p-6" key={alert.id}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${alert.isResolved ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>{alert.isResolved ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}</span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Title as="h2">{medicine?.brandName ?? "Inventory item"}</Title><Badge tone={alert.isResolved ? "success" : "danger"}>{alert.isResolved ? "Resolved" : "Low stock"}</Badge></div><p className="mt-2 text-sm text-[var(--muted)]">{alert.message}</p></div>
                {inventory && <div className="rounded-[var(--radius-sm)] bg-[var(--secondary)] px-5 py-3 text-center"><p className="text-2xl font-bold">{inventory.quantityOnHand}</p><p className="text-xs text-[var(--muted)]">units left</p></div>}
              </div>
            </Card>
          )
        })}
        {!lowStock.length && <Card className="p-12 text-center"><CheckCircle2 className="mx-auto text-emerald-700" size={34} /><Title as="h2" className="mt-4">Stock levels look healthy</Title><p className="mt-2 text-sm text-[var(--muted)]">No items are currently below threshold.</p></Card>}
      </div>
    </div>
  )
}
