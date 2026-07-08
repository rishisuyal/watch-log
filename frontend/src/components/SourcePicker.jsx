import { useState } from 'react'
import { sourceColor } from '../lib/logs'

// The "Sources" stat card, now interactive: click to open a checklist of all
// services (from /api/sources) and pick which ones to view. selected === null
// means "all services".
export default function SourcePicker({ sources, selected, onChange }) {
  const [open, setOpen] = useState(false)
  const all = selected === null

  const toggle = (name) => {
    const next = new Set(all ? sources.map((s) => s.name) : selected)
    next.has(name) ? next.delete(name) : next.add(name)
    onChange(next.size === sources.length ? null : next)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full text-left bg-surface border border-white/10 rounded-[10px] px-4 py-3.5 min-w-0 cursor-pointer hover:border-white/25 transition-colors"
      >
        <div className="text-xs font-semibold text-ink-3 uppercase tracking-[0.06em] mb-1.5 flex items-center justify-between">
          Sources <span className="normal-case tracking-normal">{open ? '▲' : '▼'}</span>
        </div>
        <div className="text-[28px] font-semibold leading-[1.1] tracking-tight">
          {all ? sources.length : `${selected.size}/${sources.length}`}
        </div>
        <div className="text-xs text-ink-3 mt-1 truncate">
          {all ? 'all services' : [...selected].slice(0, 3).join(', ') || 'none selected'}
        </div>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute z-20 mt-2 w-64 max-h-72 overflow-y-auto bg-surface border border-white/15 rounded-[10px] shadow-xl p-1.5">
            <label className="flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-white/5 cursor-pointer text-[13px] font-semibold">
              <input
                type="checkbox"
                checked={all}
                onChange={() => onChange(null)}
                className="accent-accent-hover"
              />
              All sources
            </label>
            <div className="border-t border-hairline my-1" />
            {sources.map((s) => {
              const c = sourceColor(s.name)
              const checked = all || selected.has(s.name)
              return (
                <label key={s.name} className="flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-white/5 cursor-pointer text-[13px]">
                  <input type="checkbox" checked={checked} onChange={() => toggle(s.name)} className="accent-accent-hover" />
                  <span className="size-2 rounded-full shrink-0" style={{ background: c }} />
                  <span className="flex-1 truncate">{s.name}</span>
                  <span className="text-xs text-ink-3">{s.count.toLocaleString()}</span>
                </label>
              )
            })}
            {sources.length === 0 && (
              <div className="px-2.5 py-2 text-xs text-ink-3">No sources yet</div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
