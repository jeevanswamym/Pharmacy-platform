import { ArrowRight, Clock3, MapPin, Navigation } from "lucide-react"
import Link from "next/link"
import { Badge, Card, Eyebrow, Title } from "@/components/ui/primitives"
import { getAvailablePharmacies } from "@/lib/pharmacy-data"

export default async function MapPage() {
  const pharmacies = await getAvailablePharmacies()
  return (
    <div>
      <Eyebrow>Nearby availability</Eyebrow>
      <Title>Pharmacies around you</Title>
      <p className="mt-3 text-[var(--muted)]">Only pharmacies with at least one available medicine are shown.</p>
      <div className="mt-8 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-3">
          {pharmacies.map(({ pharmacy, items, medicines }, index) => (
            <Link href={`/customer/pharmacy/${pharmacy.id}`} key={pharmacy.id}>
              <Card className="mb-3 p-5 transition hover:-translate-y-1 hover:border-[var(--primary-dark)]">
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--secondary)] font-bold text-[var(--accent)]">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Title as="h2">{pharmacy.name}</Title>
                      <Badge tone="success">{items} units available</Badge>
                    </div>
                    <p className="mt-2 text-sm text-[var(--muted)]">{pharmacy.address}</p>
                    <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-[var(--muted)]">
                      <span className="flex items-center gap-1.5"><Navigation size={14} />{(0.8 + index * 1.1).toFixed(1)} km</span>
                      <span className="flex items-center gap-1.5"><Clock3 size={14} />{pharmacy.hours}</span>
                      <span>{medicines.length} medicines listed</span>
                    </div>
                  </div>
                  <ArrowRight className="mt-2 text-[var(--accent)]" size={18} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
        <Card className="map-canvas relative min-h-[34rem] overflow-hidden p-6 xl:sticky xl:top-28">
          {pharmacies.map(({ pharmacy }, index) => (
            <span className="absolute grid size-12 place-items-center rounded-full bg-[var(--accent)] font-bold text-white shadow-xl ring-8 ring-white/50" key={pharmacy.id} style={{ left: `${20 + index * 25}%`, top: `${25 + (index % 2) * 35}%` }}>
              <MapPin size={20} />
            </span>
          ))}
          <div className="absolute inset-x-6 bottom-6 rounded-[var(--radius)] border border-white/80 bg-white/90 p-5 shadow-xl backdrop-blur-xl">
            <p className="font-bold">Live stock map</p>
            <p className="mt-1 text-sm text-[var(--muted)]">Select a pharmacy card to view exact medicine availability.</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
