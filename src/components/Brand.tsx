import Link from "next/link"
import { Cross } from "lucide-react"

export default function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link className="inline-flex items-center gap-3 text-[var(--text)]" href="/">
      <span className="grid size-10 place-items-center rounded-xl bg-[var(--accent)] text-white shadow-[0_8px_20px_var(--accent-shadow)]">
        <Cross aria-hidden size={20} strokeWidth={3} />
      </span>
      {!compact && (
        <span>
          <strong className="block text-base leading-none tracking-[-0.03em]">LumaRx</strong>
          <small className="mt-1 block text-[0.65rem] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">Pharmacy intelligence</small>
        </span>
      )}
    </Link>
  )
}
