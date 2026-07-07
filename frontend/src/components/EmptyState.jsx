export default function EmptyState({ title = 'Nothing here yet', hint }) {
  return (
    <div className="h-full min-h-40 flex flex-col items-center justify-center gap-1.5 text-center p-6">
      <div className="text-2xl text-ink-3">☰</div>
      <div className="text-sm font-medium text-ink-2">{title}</div>
      {hint && <div className="text-xs text-ink-3 max-w-72">{hint}</div>}
    </div>
  )
}
