import { useEffect, useState } from 'react'
import { fetchSources } from '../api'
import Button from '../components/Button'
import LogFeed from '../components/LogFeed'
import SourcePicker from '../components/SourcePicker'
import StatTile from '../components/StatTile'

export default function LiveView({ stream }) {
  const { logs, status, totalSeen, errorsSeen, logsPerMin, pause, resume, clear, setFilter } = stream
  const [sources, setSources] = useState([])
  const [selected, setSelected] = useState(null) // null = all services

  // source list comes from ES via /api/sources (not from the buffer), refreshed
  // every 30s so newly onboarded services appear on their own
  useEffect(() => {
    let alive = true
    const load = () => fetchSources().then((s) => { if (alive) setSources(s) }).catch(() => {})
    load()
    const t = setInterval(load, 30_000)
    return () => { alive = false; clearInterval(t) }
  }, [])

  const onSelect = (next) => {
    setSelected(next)
    // server-side: unselected services are dropped inside the WS loop
    setFilter(next ? [...next] : null)
  }

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <StatTile label="Events seen" value={totalSeen.toLocaleString()} sub="this session" />
        <StatTile label="Logs / min" value={logsPerMin.toLocaleString()} sub="last 60 s" />
        <SourcePicker sources={sources} selected={selected} onChange={onSelect} />
        <StatTile label="Errors seen" value={errorsSeen.toLocaleString()} sub="this session"
          valueClassName={errorsSeen > 0 ? 'text-status-critical' : ''} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Live feed</span>
        {selected && (
          <span className="text-xs text-ink-3">— showing {[...selected].join(', ') || 'nothing'}</span>
        )}
        <span className="flex-1" />
        {status === 'paused'
          ? <Button variant="ghost" size="sm" onClick={resume}>▶ Resume</Button>
          : <Button variant="ghost" size="sm" onClick={pause}>⏸ Pause</Button>}
        <Button variant="danger" size="sm" onClick={clear}>Clear feed</Button>
      </div>

      <LogFeed
        logs={logs}
        follow
        emptyTitle={status === 'disconnected' ? 'Stream disconnected' : 'Waiting for logs…'}
        emptyHint={status === 'disconnected'
          ? 'Backend se connection nahi bana — check that the FastAPI app is up on :5001.'
          : 'Filebeat → Kafka se jaise hi events aayenge, yahan live dikhenge.'}
      />
    </div>
  )
}
