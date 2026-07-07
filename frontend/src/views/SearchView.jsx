import { useState } from 'react'
import { searchLogs } from '../api'
import LogFeed from '../components/LogFeed'
import TimeRangePicker from '../components/TimeRangePicker'

export default function SearchView() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const onSearch = async (from, to) => {
    setLoading(true)
    setError(null)
    try {
      const data = await searchLogs(from, to)
      setResults(data.map((d, i) => ({ id: i, ...d })))
    } catch (e) {
      setError(e.message)
      setResults(null)
    } finally {
      setLoading(false)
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
          {results.length.toLocaleString()} result{results.length === 1 ? '' : 's'}
        </div>
      )}

      <LogFeed
        logs={results ?? []}
        emptyTitle={results === null ? 'Search historical logs' : 'No logs in this range'}
        emptyHint={results === null
          ? 'Time range chuno (ya preset chip dabao) aur Search karo — Elasticsearch se purane logs milenge.'
          : 'Try a wider time range.'}
      />
    </div>
  )
}
