import { useCallback, useEffect, useRef, useState } from 'react'
import { detectLevel } from '../lib/logs'

const BUFFER_CAP = 500

// Connects to GET /start (SSE). Pause freezes the visible feed while incoming
// events keep collecting in a pending buffer; resume flushes them in.
export function useLogStream() {
  const [logs, setLogs] = useState([])
  const [status, setStatus] = useState('connecting') // connecting | live | paused | disconnected
  const [totalSeen, setTotalSeen] = useState(0)
  const [errorsSeen, setErrorsSeen] = useState(0)
  const [logsPerMin, setLogsPerMin] = useState(0)
  const pausedRef = useRef(false)
  const pendingRef = useRef([])
  const timesRef = useRef([])
  const idRef = useRef(0)

  useEffect(() => {
    const es = new EventSource('/api/start')
    es.onopen = () => setStatus(pausedRef.current ? 'paused' : 'live')
    es.onerror = () => setStatus('disconnected')
    es.onmessage = (e) => {
      let data
      try { data = JSON.parse(e.data) } catch { return }
      const entry = { id: idRef.current++, ...data }
      setTotalSeen((n) => n + 1)
      if (detectLevel(entry.message) === 'error') setErrorsSeen((n) => n + 1)
      timesRef.current.push(Date.now())
      if (pausedRef.current) {
        pendingRef.current = [...pendingRef.current, entry].slice(-BUFFER_CAP)
      } else {
        setLogs((prev) => [...prev, entry].slice(-BUFFER_CAP))
      }
    }
    return () => es.close()
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      const cutoff = Date.now() - 60_000
      timesRef.current = timesRef.current.filter((ts) => ts > cutoff)
      setLogsPerMin(timesRef.current.length)
    }, 2000)
    return () => clearInterval(t)
  }, [])

  const pause = useCallback(() => {
    pausedRef.current = true
    setStatus('paused')
  }, [])

  const resume = useCallback(() => {
    pausedRef.current = false
    setLogs((prev) => [...prev, ...pendingRef.current].slice(-BUFFER_CAP))
    pendingRef.current = []
    setStatus('live')
  }, [])

  const clear = useCallback(() => {
    setLogs([])
    pendingRef.current = []
  }, [])

  return { logs, status, totalSeen, errorsSeen, logsPerMin, pause, resume, clear }
}
