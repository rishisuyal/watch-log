import { useMemo, useState } from 'react'
import Button from '../components/Button'
import LogFeed from '../components/LogFeed'
import SourceBadge from '../components/SourceBadge'
import StatTile from '../components/StatTile'

export default function LiveView({ stream }) {
  const { logs, status, totalSeen, errorsSeen, logsPerMin, pause, resume, clear } = stream
  const [hidden, setHidden] = useState(() => new Set())

  const sources = useMemo(() => [...new Set(logs.map((l) => l.log_source))], [logs])
  const visible = hidden.size ? logs.filter((l) => !hidden.has(l.log_source)) : logs

  const toggleSource = (s) =>
    setHidden((prev) => {
      const next = new Set(prev)
      next.has(s) ? next.delete(s) : next.add(s)
      return next
    })

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <StatTile label="Events seen" value={totalSeen.toLocaleString()} sub="this session" />
        <StatTile label="Logs / min" value={logsPerMin.toLocaleString()} sub="last 60 s" />
        <StatTile label="Sources" value={sources.length} sub={sources.slice(0, 3).join(', ') || '—'} />
        <StatTile label="Errors seen" value={errorsSeen.toLocaleString()} sub="this session"
          valueClassName={errorsSeen > 0 ? 'text-status-critical' : ''} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-ink-3 uppercase tracking-[0.06em] mr-1">Live feed</span>
        {sources.map((s) => (
          <SourceBadge key={s} source={s} active={!hidden.has(s)} onToggle={() => toggleSource(s)} />
        ))}
        <span className="flex-1" />
        {status === 'paused'
          ? <Button variant="ghost" size="sm" onClick={resume}>▶ Resume</Button>
          : <Button variant="ghost" size="sm" onClick={pause}>⏸ Pause</Button>}
        <Button variant="danger" size="sm" onClick={clear}>Clear feed</Button>
      </div>

      <LogFeed
        logs={visible}
        follow
        emptyTitle={status === 'disconnected' ? 'Stream disconnected' : 'Waiting for logs…'}
        emptyHint={status === 'disconnected'
          ? 'Backend se connection nahi bana — check that the FastAPI app is up on :5001.'
          : 'Filebeat → Kafka se jaise hi events aayenge, yahan live dikhenge.'}
      />
    </div>
  )
}
