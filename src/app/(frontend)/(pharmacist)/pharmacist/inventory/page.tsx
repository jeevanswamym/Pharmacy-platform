import { Boxes, Search } from "lucide-react"
import { Badge, Card, Input, Title } from "@/components/ui/primitives"
import { appAuth } from "@/lib/app-auth"
import { getPharmacistData } from "@/lib/pharmacy-data"

export default async function InventoryPage() {
  const user = await appAuth.currentUser()
  if (!user) return null
  const { inventory } = await getPharmacistData(user)
  return (
    <div>
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Stock management</p><Title>Inventory control</Title><p className="mt-3 text-[var(--muted)]">Monitor levels, thresholds, and medicine details in one place.</p></div>
        <label className="relative w-full sm:max-w-xs"><span className="sr-only">Filter inventory</span><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={17} /><Input className="pl-11" placeholder="Filter stock…" /></label>
      </div>
      <Card className="mt-8 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-[var(--secondary)] text-xs uppercase tracking-[0.12em] text-[var(--muted)]">
              <tr><th className="p-4 font-bold">Medicine</th><th className="p-4 font-bold">Form</th><th className="p-4 font-bold">Aisle</th><th className="p-4 font-bold">On hand</th><th className="p-4 font-bold">Threshold</th><th className="p-4 font-bold">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {inventory.map((item) => {
                const medicine =
  item.medicine && typeof item.medicine === "object"
    ? item.medicine
    : null
                const low = item.quantityOnHand < item.lowStockThreshold
                return (
                  <tr className="transition hover:bg-[var(--secondary)]/40" key={item.id}>
                    <td className="p-4"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[var(--secondary)] text-[var(--accent)]"><Boxes size={16} /></span><div><p className="font-bold">{medicine?.brandName ?? "Medicine"}</p><p className="text-xs text-[var(--muted)]">{medicine?.genericName}</p></div></div></td>
                    <td className="p-4 text-sm text-[var(--muted)]">{medicine?.strength} {medicine?.form}</td>
                    <td className="p-4 text-sm font-semibold">{item.aisle ?? "—"}</td>
                    <td className="p-4 text-sm font-bold">{item.quantityOnHand}</td>
                    <td className="p-4 text-sm text-[var(--muted)]">{item.lowStockThreshold}</td>
                    <td className="p-4"><Badge tone={low ? "warning" : "success"}>{low ? "Restock" : "Healthy"}</Badge></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
