import Link from "next/link"
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react"

const buttonStyles = {
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_var(--accent-shadow)] transition duration-200 hover:-translate-y-0.5 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60",
  secondary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition duration-200 hover:-translate-y-0.5 hover:border-[var(--primary-dark)] hover:bg-[var(--secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
  ghost:
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--secondary)] hover:text-[var(--text)]",
}

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof buttonStyles }) {
  return <button className={`${buttonStyles[variant]} ${className}`} {...props} />
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string
  children: ReactNode
  variant?: keyof typeof buttonStyles
  className?: string
}) {
  return <Link className={`${buttonStyles[variant]} ${className}`} href={href}>{children}</Link>
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-[var(--radius)] border border-[var(--line)] bg-[color:var(--surface-glass)] shadow-[var(--shadow-card)] backdrop-blur-xl ${className}`}>
      {children}
    </section>
  )
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode
  tone?: "neutral" | "success" | "warning" | "danger"
}) {
  const tones = {
    neutral: "bg-[var(--secondary)] text-[var(--text)]",
    success: "bg-emerald-100 text-emerald-800",
    warning: "bg-amber-100 text-amber-900",
    danger: "bg-rose-100 text-rose-800",
  }
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>
}

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`min-h-12 w-full rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--focus)] ${className}`}
      {...props}
    />
  )
}

export function Title({
  children,
  as = "h1",
  className = "",
}: {
  children: ReactNode
  as?: "h1" | "h2" | "h3"
  className?: string
}) {
  const Component = as
  const size = as === "h1" ? "text-3xl sm:text-4xl" : as === "h2" ? "text-xl sm:text-2xl" : "text-base"
  return <Component className={`${size} font-bold tracking-[-0.035em] text-[var(--text)] ${className}`}>{children}</Component>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{children}</p>
}
