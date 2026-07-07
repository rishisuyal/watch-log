// POST /search on the FastAPI backend — {from, to} range query over log_time
export async function searchLogs(from, to) {
  const res = await fetch('/api/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  // backend returns {msg: "<error>"} instead of an HTTP error on failure
  if (json.msg !== undefined) throw new Error(json.msg)
  return json.data ?? []
}
