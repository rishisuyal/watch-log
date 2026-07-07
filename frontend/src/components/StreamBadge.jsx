const states = {
  connecting: { cls: 'text-ink-3 bg-white/8', label: '… CONNECTING' },
  live: { cls: 'text-status-good bg-status-good/12', label: 'LIVE', dot: true },
  paused: { cls: 'text-ink-3 bg-white/8', label: '⏸ PAUSED' },
  disconnected: { cls: 'text-status-critical bg-status-critical/14', label: '✕ DISCONNECTED' },
}

export default function StreamBadge({ status }) {
  const s = states[status] ?? states.connecting
  return (
    <span className={`inline-flex items-center gap-1.5 h-[22px] px-2 rounded-[5px] text-[11.5px] font-semibold tracking-wide ${s.cls}`}>
      {s.dot && <span className="size-[7px] rounded-full bg-status-good shadow-[0_0_0_4px_rgba(12,163,12,0.15)]" />}
      {s.label}
    </span>
  )
}
