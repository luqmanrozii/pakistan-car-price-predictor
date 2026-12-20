export default function MetricCard({ icon: Icon, label, value, children }) {
  return (
    <article className="analytics-card flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="mb-0! text-sm! font-semibold!">{label}</h3>
        <Icon aria-hidden size={20} className="shrink-0 text-accent" />
      </div>
      <strong className="mt-auto text-2xl tracking-tight tabular-nums">{value}</strong>
      <p className="text-sm text-muted">{children}</p>
    </article>
  )
}
