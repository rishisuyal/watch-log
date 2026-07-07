import { sourceColor } from '../lib/logs'

// Dot + name in a tinted pill — the source name is always text, never color alone.
// Renders as a toggle chip when onToggle is given (live-feed filter).
export default function SourceBadge({ source, active = true, onToggle }) {
  const c = sourceColor(source)
  const Tag = onToggle ? 'button' : 'span'
  return (
    <Tag
      onClick={onToggle}
      aria-pressed={onToggle ? active : undefined}
      style={active ? { color: c, background: `${c}1f`, borderColor: `${c}59` } : undefined}
      className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full border text-xs font-medium
        ${onToggle ? 'cursor-pointer' : ''}
        ${active ? '' : 'text-ink-3 border-white/15 bg-transparent'}`}
    >
      <span className="size-2 rounded-full shrink-0" style={{ background: active ? c : '#898781' }} />
      {source}
    </Tag>
  )
}
