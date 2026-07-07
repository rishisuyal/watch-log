import { useEffect, useRef } from 'react'
import LogRow from './LogRow'
import EmptyState from './EmptyState'

// Scrollable feed. With `follow` it sticks to the bottom while new logs arrive
// (until the user scrolls up). With `onEndReached` it fires when the user
// scrolls near the end — used for search pagination.
export default function LogFeed({ logs, follow = false, onEndReached, emptyTitle, emptyHint }) {
  const ref = useRef(null)
  const stickRef = useRef(true)

  useEffect(() => {
    const el = ref.current
    if (el && follow && stickRef.current) el.scrollTop = el.scrollHeight
  }, [logs, follow])

  const onScroll = () => {
    const el = ref.current
    const fromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    stickRef.current = fromBottom < 40
    if (onEndReached && fromBottom < 200) onEndReached()
  }

  return (
    <div
      ref={ref}
      onScroll={follow || onEndReached ? onScroll : undefined}
      className="bg-surface border border-white/10 rounded-[10px] overflow-y-auto min-h-0 flex-1"
    >
      {logs.length === 0
        ? <EmptyState title={emptyTitle} hint={emptyHint} />
        : logs.map((log) => <LogRow key={log.id ?? `${log.log_time}-${log.message}`} log={log} />)}
    </div>
  )
}
