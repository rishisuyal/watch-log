export default function StatTile({ label, value, sub, valueClassName = '' }) {
  return (
    <div className="bg-surface border border-white/10 rounded-[10px] px-4 py-3.5 min-w-0">
      <div className="text-xs font-semibold text-ink-3 uppercase tracking-[0.06em] mb-1.5">{label}</div>
      <div className={`text-[28px] font-semibold leading-[1.1] tracking-tight ${valueClassName}`}>{value}</div>
      {sub && <div className="text-xs text-ink-3 mt-1 truncate">{sub}</div>}
    </div>
  )
}
