// Log-source series — fixed slot order (CVD-validated). A source keeps the slot
// it got on first sight for the whole session; slots are never reshuffled.
export const SERIES = [
  '#3987e5', // blue
  '#199e70', // aqua
  '#c98500', // yellow
  '#008300', // green
  '#9085e9', // violet
  '#e66767', // red
  '#d55181', // magenta
  '#d95926', // orange
]

const slotBySource = new Map()

export function sourceColor(source) {
  if (!slotBySource.has(source)) slotBySource.set(source, slotBySource.size % SERIES.length)
  return SERIES[slotBySource.get(source)]
}

// The backend sends no level field — derive it from the message text
export function detectLevel(message = '') {
  const m = message.toUpperCase()
  if (m.includes('ERROR') || m.includes('FATAL') || m.includes('CRITICAL')) return 'error'
  if (m.includes('WARN')) return 'warn'
  return 'log'
}
