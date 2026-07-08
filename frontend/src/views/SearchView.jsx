import { useEffect, useRef, useState } from 'react'
import { fetchSources, searchLogs } from '../api'
import LogFeed from '../components/LogFeed'
import SourceBadge from '../components/SourceBadge'
import TimeRangePicker from '../components/TimeRangePicker'

export default function SearchView() {
  const [results, setResults] = useState(null)
  const [cursor, setCursor] = useState(null)   // search_after cursor; null = no more pages
  const [range, setRange] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [sources, setSources] = useState([])
  const [picked, setPicked] = useState(null) // null = all; otherwise a single service name
  const busyRef = useRef(false)

  useEffect(() => {
    fetchSources().then(setSources).catch(() => {})
  }, [])

  const pickedList = () => (picked ? [picked] : null)

  const runSearch = async (from, to, sel = pickedList()) => {
    setLoading(true)
    setError(null)
    try {
      const { data, next } = await searchLogs(from, to, null, sel)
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

  // all-or-one: picking a service selects only it; picking it again = back to all.
  // Re-runs the search because the old search_after cursor belongs to the old filter.
  const toggleSource = (name) => {
    const next = picked === name ? null : name
    setPicked(next)
    if (range) runSearch(range.from, range.to, next ? [next] : null)
  }

  // called by LogFeed when the user scrolls near the end
  const loadMore = async () => {
    if (!cursor || !range || busyRef.current) return
    busyRef.current = true
    setLoadingMore(true)
    try {
      const { data, next } = await searchLogs(range.from, range.to, cursor, pickedList())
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
      <TimeRangePicker onSearch={runSearch} loading={loading} />

      {sources.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-ink-3 uppercase tracking-[0.06em]">Services</span>
          {sources.map((s) => (
            <SourceBadge key={s.name} source={s.name}
              active={picked === null || picked === s.name}
              onToggle={() => toggleSource(s.name)} />
          ))}
          {picked !== null && (
            <button onClick={() => toggleSource(picked)}
              className="text-xs text-accent-hover hover:underline cursor-pointer">
              all
            </button>
          )}
        </div>
      )}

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
          ? 'Pick a time range (or a preset chip) and hit Search to fetch historical logs from Elasticsearch.'
          : 'Try a wider time range or more services.'}
      />
    </div>
  )
}
