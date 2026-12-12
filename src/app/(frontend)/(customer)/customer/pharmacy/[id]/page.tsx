import { ArrowLeft, Clock3, MapPin, Phone, Pill } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Badge, Card, Eyebrow, Title } from "@/components/ui/primitives"
import { getPharmacyStock } from "@/lib/pharmacy-data"

export default async function PharmacyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  let data
  try {
    data = await getPharmacyStock(id)
  } catch {
    notFound()
  }
  const { pharmacy, inventory } = data
  return (
    <div>
      <Link className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)]" href="/customer/map"><ArrowLeft size={16} />Back to nearby map</Link>
      <Card className="overflow-hidden">
        <div className="map-canvas h-40" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
            <div>
              <Eyebrow>Verified pharmacy</Eyebrow>
              <Title>{pharmacy.name}</Title>
              <p className="mt-3 flex items-start gap-2 text-sm text-[var(--muted)]"><MapPin className="mt-0.5 shrink-0" size={16} />{pharmacy.address}</p>
            </div>
            <Badge tone="success">Open · Active</Badge>
          </div>
          <div className="mt-6 flex flex-wrap gap-5 border-t border-[var(--line)] pt-5 text-sm font-semibold text-[var(--muted)]">
            <span className="flex items-center gap-2"><Phone size={16} />{pharmacy.phone}</span>
            <span className="flex items-center gap-2"><Clock3 size={16} />{pharmacy.hours}</span>
          </div>
        </div>
      </Card>
      <div className="mt-8">
        <Title as="h2">Medicine in stock</Title>
        <div className="mt-4 grid gap-3">
          {inventory.map((item) => {
            if (!item.medicine || typeof item.medicine !== "object") return null
            return (
              <Card className="flex items-center gap-4 p-5" key={item.id}>
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--secondary)] text-[var(--accent)]"><Pill size={20} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.medicine.brandName}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">{item.medicine.genericName} · {item.medicine.strength} · {item.medicine.form}</p>
                </div>
                <div className="text-right">
                  <Badge tone={item.quantityOnHand <= item.lowStockThreshold ? "warning" : "success"}>{item.quantityOnHand} units</Badge>
                  <p className="mt-2 text-xs text-[var(--muted)]">Aisle {item.aisle ?? "—"}</p>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
