import { useState } from 'react'
import Button from './Button'

const PRESETS = [
  { label: 'Last 15 min', minutes: 15 },
  { label: 'Last 1 hr', minutes: 60 },
  { label: 'Last 24 hr', minutes: 1440 },
  { label: 'Last 7 days', minutes: 10080 },
]

// datetime-local wants "YYYY-MM-DDTHH:mm" in local time
function toLocalInput(date) {
  const off = date.getTimezoneOffset()
  return new Date(date.getTime() - off * 60_000).toISOString().slice(0, 16)
}

export default function TimeRangePicker({ onSearch, loading }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [preset, setPreset] = useState(null)

  const applyPreset = (p) => {
    const now = new Date()
    setFrom(toLocalInput(new Date(now.getTime() - p.minutes * 60_000)))
    setTo(toLocalInput(now))
    setPreset(p.label)
  }

  const inputCls = `bg-page border border-white/15 rounded-md text-ink font-mono text-[13px] h-8 px-2.5
    focus:outline-none focus:border-accent-hover focus:ring-[3px] focus:ring-accent-hover/25`

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (from && to) onSearch(from, to) }}
      className="bg-surface border border-white/10 rounded-[10px] px-4 py-3.5 flex flex-col gap-3"
    >
      <div className="flex items-end gap-3 flex-wrap">
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-3 uppercase tracking-[0.06em]">
          From
          <input type="datetime-local" required value={from} className={inputCls}
            onChange={(e) => { setFrom(e.target.value); setPreset(null) }} />
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-3 uppercase tracking-[0.06em]">
          To
          <input type="datetime-local" required value={to} className={inputCls}
            onChange={(e) => { setTo(e.target.value); setPreset(null) }} />
        </label>
        <Button type="submit" disabled={loading || !from || !to}>
          {loading ? 'Searching…' : 'Search'}
        </Button>
      </div>
      <div className="flex gap-2 flex-wrap">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={preset === p.label}
            onClick={() => applyPreset(p)}
            className={`h-[26px] px-2.5 rounded-full text-xs font-medium border cursor-pointer transition-colors
              ${preset === p.label
                ? 'bg-accent-hover/15 text-accent-hover border-accent-hover/50'
                : 'bg-transparent text-ink-2 border-white/15 hover:bg-white/5'}`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </form>
  )
}
