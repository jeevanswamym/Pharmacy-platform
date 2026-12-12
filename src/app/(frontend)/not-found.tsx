import { SearchX } from "lucide-react"
import { ButtonLink, Card, Title } from "@/components/ui/primitives"

export default function NotFound() {
  return (
    <main className="theme-customer grid min-h-screen place-items-center bg-[var(--background)] p-6">
      <Card className="max-w-lg p-10 text-center">
        <SearchX className="mx-auto text-[var(--accent)]" size={40} />
        <Title className="mt-5">We couldn’t find that record.</Title>
        <p className="mt-3 text-[var(--muted)]">The pharmacy may be inactive or the address may have changed.</p>
        <ButtonLink className="mt-7" href="/customer/dashboard">Return to search</ButtonLink>
      </Card>
    </main>
  )
}
