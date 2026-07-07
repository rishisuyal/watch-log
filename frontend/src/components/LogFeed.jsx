import { useEffect, useRef } from 'react'
import LogRow from './LogRow'
import EmptyState from './EmptyState'

// Scrollable feed that sticks to the bottom while new logs arrive,
// but stops following the moment the user scrolls up.
export default function LogFeed({ logs, follow = false, emptyTitle, emptyHint }) {
  const ref = useRef(null)
  const stickRef = useRef(true)

  useEffect(() => {
    const el = ref.current
    if (el && follow && stickRef.current) el.scrollTop = el.scrollHeight
  }, [logs, follow])

  const onScroll = () => {
    const el = ref.current
    stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
  }

  return (
    <div
      ref={ref}
      onScroll={follow ? onScroll : undefined}
      className="bg-surface border border-white/10 rounded-[10px] overflow-y-auto min-h-0 flex-1"
    >
      {logs.length === 0
        ? <EmptyState title={emptyTitle} hint={emptyHint} />
        : logs.map((log) => <LogRow key={log.id ?? `${log.log_time}-${log.message}`} log={log} />)}
    </div>
  )
}
