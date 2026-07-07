import { useRef, useState } from 'react'
import { searchLogs } from '../api'
import LogFeed from '../components/LogFeed'
import TimeRangePicker from '../components/TimeRangePicker'

export default function SearchView() {
  const [results, setResults] = useState(null)
  const [cursor, setCursor] = useState(null)   // search_after cursor; null = no more pages
  const [range, setRange] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const busyRef = useRef(false)

  const onSearch = async (from, to) => {
    setLoading(true)
    setError(null)
    try {
      const { data, next } = await searchLogs(from, to)
      setResults(data.map((d, i) => ({ id: i, ...d })))
      setCursor(next)
      setRange({ from, to })
    } catch (e) {
      setError(e.message)
      setResults(null)
      setCursor(null)
    } finally {
      setLoading(false)
    }
  }

  // called by LogFeed when the user scrolls near the end
  const loadMore = async () => {
    if (!cursor || !range || busyRef.current) return
    busyRef.current = true
    setLoadingMore(true)
    try {
      const { data, next } = await searchLogs(range.from, range.to, cursor)
      setResults((prev) => [...prev, ...data.map((d, i) => ({ id: prev.length + i, ...d }))])
      setCursor(next)
    } catch (e) {
      setError(e.message)
    } finally {
      busyRef.current = false
      setLoadingMore(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 min-h-0 flex-1">
      <TimeRangePicker onSearch={onSearch} loading={loading} />

      {error && (
        <div className="flex items-center gap-2 text-[13px] text-status-critical bg-status-critical/10 border border-status-critical/30 rounded-md px-3 py-2">
          ✕ Search failed: {error}
        </div>
      )}

      {results !== null && (
        <div className="text-xs text-ink-3">
          {results.length.toLocaleString()}{cursor ? '+' : ''} result{results.length === 1 ? '' : 's'}
          {loadingMore && <span className="ml-2 text-accent-hover">loading more…</span>}
        </div>
      )}

      <LogFeed
        logs={results ?? []}
        onEndReached={cursor ? loadMore : undefined}
        emptyTitle={results === null ? 'Search historical logs' : 'No logs in this range'}
        emptyHint={results === null
          ? 'Time range chuno (ya preset chip dabao) aur Search karo — Elasticsearch se purane logs milenge.'
          : 'Try a wider time range.'}
      />
    </div>
  )
}
