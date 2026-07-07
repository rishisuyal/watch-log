import { useState } from 'react'
import StreamBadge from './components/StreamBadge'
import { useLogStream } from './hooks/useLogStream'
import LiveView from './views/LiveView'
import SearchView from './views/SearchView'

const TABS = ['Live', 'Search']

export default function App() {
  const [tab, setTab] = useState('Live')
  // stream lives here so switching tabs never drops the SSE connection
  const stream = useLogStream()

  return (
    <div className="h-screen flex flex-col max-w-6xl mx-auto px-5 py-4 gap-4">
      <header className="flex items-center gap-4">
        <div>
          <h1 className="text-lg font-semibold leading-tight">Watch-Log</h1>
          <p className="text-xs text-ink-3">Kafka → Elasticsearch log monitoring</p>
        </div>
        <nav className="flex gap-1 ml-6">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-current={tab === t ? 'page' : undefined}
              className={`h-8 px-3.5 rounded-md text-[13px] font-semibold cursor-pointer transition-colors
                ${tab === t ? 'bg-white/8 text-ink' : 'text-ink-3 hover:text-ink-2 hover:bg-white/4'}`}
            >
              {t}
            </button>
          ))}
        </nav>
        <span className="flex-1" />
        <StreamBadge status={stream.status} />
      </header>

      {tab === 'Live' ? <LiveView stream={stream} /> : <SearchView />}
    </div>
  )
}
