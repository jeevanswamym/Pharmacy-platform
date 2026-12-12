export default function CustomerLoading() {
  return (
    <div className="space-y-6" aria-label="Loading customer workspace">
      <div className="skeleton h-10 w-64 rounded-xl" />
      <div className="skeleton h-28 w-full rounded-[var(--radius)]" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => <div className="skeleton h-36 rounded-[var(--radius)]" key={item} />)}
      </div>
    </div>
  )
}
