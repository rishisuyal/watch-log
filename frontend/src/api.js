// POST /search on the FastAPI backend — {from, to} range query over log_time.
// `after` is the search_after cursor from the previous page's `next` field.
export async function searchLogs(from, to, after = null) {
  const res = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, after }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  // backend returns {msg: "<error>"} instead of an HTTP error on failure
  if (json.msg !== undefined) throw new Error(json.msg)
  return { data: json.data ?? [], next: json.next ?? null }
}
