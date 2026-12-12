import { Building2, ChevronRight, PackageCheck, Pill } from "lucide-react"
import Link from "next/link"
import SearchBar from "@/components/SearchBar"
import { Badge, Card, Eyebrow, Title } from "@/components/ui/primitives"
import { searchMedicines } from "@/lib/pharmacy-data"

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = (await searchParams).q?.trim() ?? ""
  const { medicines, inventory } = await searchMedicines(query)
  return (
    <div>
      <Eyebrow>Medicine directory</Eyebrow>
      <Title>{query ? `Results for “${query}”` : "Browse available medicine"}</Title>
      <p className="mt-3 text-[var(--muted)]">{medicines.length} catalog matches with live availability checks.</p>
      <div className="mt-7"><SearchBar defaultValue={query} /></div>
      <div className="mt-8 space-y-4">
        {medicines.map((medicine) => {
          const listings = inventory.filter((item) => {
  const relation = item.medicine
  const relatedMedicineID =
    typeof relation === "object" && relation !== null
      ? relation.id
      : relation

  return String(relatedMedicineID) === String(medicine.id)
})
          return (
            <Card className="p-5 sm:p-6" key={medicine.id}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <span className="grid size-14 shrink-0 place-items-center rounded-[var(--radius-sm)] bg-[var(--secondary)] text-[var(--accent)]"><Pill size={25} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Title as="h2">{medicine.brandName}</Title>
                    {medicine.requiresRx && <Badge tone="warning">Prescription</Badge>}
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--muted)]">{medicine.genericName} · {medicine.strength} · {medicine.form}</p>
                  <p className="mt-2 text-xs text-[var(--muted)]">{medicine.manufacturer}</p>
                </div>
                <div className="sm:text-right">
                  <Badge tone={listings.length ? "success" : "neutral"}><PackageCheck className="mr-1.5" size={13} />{listings.length ? `${listings.length} locations` : "Not available"}</Badge>
                </div>
              </div>
              {listings.length > 0 && (
                <div className="mt-5 grid gap-2 border-t border-[var(--line)] pt-4 sm:grid-cols-2">
                  {listings.slice(0, 4).map((item) => {
                    if (!item.pharmacy || typeof item.pharmacy !== "object") return null
                    return (
                      <Link className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--secondary)] px-4 py-3 text-sm font-semibold transition hover:-translate-y-0.5" href={`/customer/pharmacy/${item.pharmacy.id}`} key={item.id}>
                        <span className="flex items-center gap-2"><Building2 size={16} />{item.pharmacy.name}</span>
                        <span className="flex items-center gap-1 text-[var(--accent)]">{item.quantityOnHand} units <ChevronRight size={15} /></span>
                      </Link>
                    )
                  })}
                </div>
              )}
            </Card>
          )
        })}
        {!medicines.length && (
          <Card className="p-12 text-center">
            <Pill className="mx-auto text-[var(--muted)]" size={34} />
            <Title as="h2" className="mt-4">No medicine matches yet</Title>
            <p className="mt-2 text-sm text-[var(--muted)]">Check the spelling or search by a generic name.</p>
          </Card>
        )}
      </div>
    </div>
  )
}
