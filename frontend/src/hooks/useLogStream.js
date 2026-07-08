import { useCallback, useEffect, useRef, useState } from 'react'
import { detectLevel } from '../lib/logs'

const BUFFER_CAP = 500

// Live logs over WebSocket. Pause sends a control frame — the server closes its
// Kafka consumer mid-loop (a real pause) while the socket stays open. Resume
// sends another frame; the server re-attaches from 'latest'.
export function useLogStream() {
  const [logs, setLogs] = useState([])
  const [status, setStatus] = useState('connecting') // connecting | live | paused | disconnected
  const [totalSeen, setTotalSeen] = useState(0)
  const [errorsSeen, setErrorsSeen] = useState(0)
  const [logsPerMin, setLogsPerMin] = useState(0)
  const wsRef = useRef(null)
  const pausedRef = useRef(false)
  const markerRef = useRef(null)
  const filterRef = useRef(null)
  const timesRef = useRef([])
  const idRef = useRef(0)
  const retryRef = useRef(null)

  const connect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.onclose = null
      wsRef.current.close()
    }
    setStatus('connecting')
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const ws = new WebSocket(`${proto}://${window.location.host}/api/ws`)
    wsRef.current = ws
    ws.onopen = () => {
      // server keeps filter state per-connection — resend it after (re)connect
      if (filterRef.current) ws.send(JSON.stringify({ filter: filterRef.current }))
      if (pausedRef.current) {
        ws.send('pause')
        setStatus('paused')
      } else {
        setStatus('live')
      }
    }
    ws.onclose = () => {
      // unlike EventSource, WebSocket doesn't auto-reconnect — do it ourselves
      setStatus('disconnected')
      retryRef.current = setTimeout(connect, 3000)
    }
    ws.onmessage = (e) => {
      let data
      try { data = JSON.parse(e.data) } catch { return }
      const entry = { id: idRef.current++, ...data }
      setTotalSeen((n) => n + 1)
      if (detectLevel(entry.message) === 'error') setErrorsSeen((n) => n + 1)
      timesRef.current.push(Date.now())
      setLogs((prev) => [...prev, entry].slice(-BUFFER_CAP))
    }
  }, [])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(retryRef.current)
      if (wsRef.current) {
        wsRef.current.onclose = null
        wsRef.current.close()
      }
    }
  }, [connect])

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
    // realtime pause: server breaks its Kafka consumer loop, socket stays open
    if (wsRef.current?.readyState === WebSocket.OPEN) wsRef.current.send('pause')
    // drop a separator row in the feed so the pause point stays visible
    const marker = { id: idRef.current++, marker: true, text: `paused at ${new Date().toLocaleTimeString()}` }
    markerRef.current = marker.id
    setLogs((prev) => [...prev, marker].slice(-BUFFER_CAP))
    setStatus('paused')
  }, [])

  const resume = useCallback(() => {
    pausedRef.current = false
    // stamp the resume time onto the same separator (events in between were skipped)
    setLogs((prev) => prev.map((l) => l.id === markerRef.current
      ? { ...l, text: `${l.text} → resumed at ${new Date().toLocaleTimeString()} · events in between skipped` }
      : l))
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send('resume')
      setStatus('live')
    } else {
      connect()
    }
  }, [connect])

  const clear = useCallback(() => setLogs([]), [])

  // server-side source filter: null = all services
  const setFilter = useCallback((sources) => {
    filterRef.current = sources
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ filter: sources }))
    }
  }, [])

  return { logs, status, totalSeen, errorsSeen, logsPerMin, pause, resume, clear, setFilter }
}
