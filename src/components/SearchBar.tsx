import { LocateFixed, Search } from "lucide-react"
import { Button, Input } from "@/components/ui/primitives"

export default function SearchBar({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form action="/customer/search" className="flex flex-col gap-3 rounded-[var(--radius)] border border-[var(--line)] bg-[color:var(--surface-glass)] p-3 shadow-[var(--shadow-card)] backdrop-blur-xl sm:flex-row">
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">Search medicine by brand or generic name</span>
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]" size={20} />
        <Input className="border-0 bg-transparent pl-12 text-base focus:ring-0" defaultValue={defaultValue} name="q" placeholder="Search brand, generic name, or condition" />
      </label>
      <Button type="submit"><Search aria-hidden size={18} />Find medicine</Button>
      <span className="hidden items-center gap-2 px-2 text-xs font-semibold text-[var(--muted)] xl:flex"><LocateFixed size={15} />Within 5 km</span>
    </form>
  )
}
