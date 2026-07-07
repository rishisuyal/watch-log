import { detectLevel, sourceColor } from '../lib/logs'

function Message({ text, level }) {
  if (level === 'error' || level === 'warn') {
    const token = level === 'error' ? /ERROR|FATAL|CRITICAL/i : /WARN(?:ING)?/i
    const m = text.match(token)
    if (m) {
      const cls = level === 'error' ? 'text-status-critical' : 'text-status-warn'
      return (
        <>
          {text.slice(0, m.index)}
          <b className={cls}>{m[0]}</b>
          {text.slice(m.index + m[0].length)}
        </>
      )
    }
  }
  return text
}

const levelCls = {
  error: 'border-l-status-critical bg-status-critical/5',
  warn: 'border-l-status-warn',
  log: 'border-l-transparent',
}

export default function LogRow({ log }) {
  const level = detectLevel(log.message)
  const c = sourceColor(log.log_source)
  return (
    <div className={`flex items-center gap-3 px-3.5 py-2 border-b border-hairline last:border-b-0 border-l-2 hover:bg-white/4 ${levelCls[level]}`}>
      <span className="font-mono text-[12.5px] text-ink-3 tabular-nums shrink-0">{log.log_time}</span>
      <span className="flex items-center gap-1.5 w-[130px] shrink-0 text-xs font-medium truncate" style={{ color: c }} title={log.log_source}>
        <span className="size-2 rounded-full shrink-0" style={{ background: c }} />
        {log.log_source}
      </span>
      <span className="font-mono text-[13px] text-[#e8e7e0] truncate" title={log.message}>
        <Message text={log.message} level={level} />
      </span>
    </div>
  )
}
