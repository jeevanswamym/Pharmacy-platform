"use client"

import { motion } from "framer-motion"
import {
  Bell,
  Boxes,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Search,
  ShieldAlert,
  TimerReset,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import Brand from "@/components/Brand"

const customerNav = [
  { href: "/customer/dashboard", label: "Discover", icon: LayoutDashboard },
  { href: "/customer/search", label: "Medicine search", icon: Search },
  { href: "/customer/map", label: "Nearby map", icon: MapPinned },
]

const pharmacistNav = [
  { href: "/pharmacist/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/pharmacist/inventory", label: "Inventory", icon: Boxes },
  { href: "/pharmacist/expiry", label: "Expiry watch", icon: TimerReset },
  { href: "/pharmacist/alerts", label: "Stock alerts", icon: ShieldAlert },
]

export default function AppShell({
  role,
  children,
  userName,
}: {
  role: "customer" | "pharmacist"
  children: ReactNode
  userName?: string
}) {
  const pathname = usePathname()
  const nav = role === "customer" ? customerNav : pharmacistNav

  return (
    <div className={`theme-${role} min-h-screen bg-[var(--background)] text-[var(--text)]`}>
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--line)] bg-[color:var(--surface-glass)] p-6 backdrop-blur-xl lg:flex">
          <Brand />
          <nav className="mt-12 space-y-2" aria-label={`${role} navigation`}>
            {nav.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href
              return (
                <Link
                  className={`relative flex items-center gap-3 rounded-[var(--radius-sm)] px-4 py-3 text-sm font-semibold transition ${active ? "text-[var(--text)]" : "text-[var(--muted)] hover:bg-[var(--secondary)] hover:text-[var(--text)]"}`}
                  href={item.href}
                  key={item.href}
                >
                  {active && <motion.span className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] bg-[var(--secondary)]" layoutId={`${role}-nav`} />}
                  <Icon aria-hidden size={18} />
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <div className="mt-auto rounded-[var(--radius)] border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="mb-3 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-full bg-[var(--primary)] text-sm font-bold text-[var(--text)]">{userName?.slice(0, 1) ?? (role === "customer" ? "C" : "P")}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{userName ?? (role === "customer" ? "Guest search" : "Pharmacy staff")}</p>
                <p className="text-xs capitalize text-[var(--muted)]">{role}</p>
              </div>
            </div>
            <Link className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]" href="/">
              <LogOut aria-hidden size={14} /> Exit workspace
            </Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1 lg:pl-64">
          <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-[var(--line)] bg-[color:var(--surface-glass)] px-5 backdrop-blur-xl sm:px-8 lg:px-10">
            <div className="lg:hidden"><Brand compact /></div>
            <div className="hidden lg:block">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--muted)]">{role === "customer" ? "Glacier Mint workspace" : "Warm Porcelain workspace"}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-[var(--muted)] sm:inline">Live inventory network</span>
              <span className="relative grid size-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]">
                <Bell aria-hidden size={17} />
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[var(--accent)] ring-2 ring-[var(--surface)]" />
              </span>
            </div>
          </header>
          <motion.main
            animate={{ opacity: 1, y: 0 }}
            className="p-5 pb-28 sm:p-8 lg:p-10"
            initial={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {children}
          </motion.main>
          <nav className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-[var(--radius)] border border-[var(--line)] bg-[color:var(--surface-glass)] p-2 shadow-2xl backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
            {nav.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href
              return (
                <Link className={`flex min-w-16 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[0.65rem] font-bold ${active ? "bg-[var(--secondary)] text-[var(--text)]" : "text-[var(--muted)]"}`} href={item.href} key={item.href}>
                  <Icon aria-hidden size={18} />{item.label.split(" ")[0]}
                </Link>
              )
            })}
          </nav>
        </div>
      </div>
    </div>
  )
}
