// POST /search on the FastAPI backend — {from, to} range query over log_time.
// `after` is the search_after cursor; `sources` limits to selected services.
export async function searchLogs(from, to, after = null, sources = null) {
  const res = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, after, sources }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  // backend returns {msg: "<error>"} instead of an HTTP error on failure
  if (json.msg !== undefined) throw new Error(json.msg)
  return { data: json.data ?? [], next: json.next ?? null }
}

// GET /sources — distinct services from Elasticsearch (not from the live buffer,
// so quiet services stay listed)
export async function fetchSources() {
  const res = await fetch('/api/sources')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  if (json.msg !== undefined) throw new Error(json.msg)
  return json.sources ?? []
}
