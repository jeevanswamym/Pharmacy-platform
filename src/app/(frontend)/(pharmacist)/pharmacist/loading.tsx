export default function PharmacistLoading() {
  return (
    <div className="space-y-6" aria-label="Loading pharmacy operations">
      <div className="skeleton h-10 w-72 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div className="skeleton h-32 rounded-[var(--radius)]" key={item} />)}
      </div>
      <div className="skeleton h-80 rounded-[var(--radius)]" />
    </div>
  )
}
