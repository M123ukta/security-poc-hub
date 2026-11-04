import { useState } from 'react'
import CodeBlock from '../CodeBlock'
import StatusBadge from '../StatusBadge'
import { evidenceLogs } from '../../data/configDriftEvidence'

const filters = ['Baseline', 'Scenario 1', 'Scenario 2', 'Scenario 3']

/** Lets visitors flip through the captured terminal evidence, one scenario at a time. */
export default function EvidenceBrowser() {
  const [filter, setFilter] = useState('Scenario 1')
  const items = evidenceLogs.filter((e) => e.scenario === filter)

  return (
    <div>
      <div role="group" aria-label="Choose evidence" className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
              filter === f ? 'border-signal/60 bg-signal/10 text-signal' : 'border-line text-slate-400 hover:text-slate-100'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-8">
        {items.map((e) => (
          <figure key={e.id} className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <h3 className="font-medium text-slate-100">{e.title}</h3>
              <StatusBadge kind="verified">Real output · redacted</StatusBadge>
            </div>
            <CodeBlock file={`${e.scenario} · terminal transcript`} code={e.code} lang="text" />
            <figcaption className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              {[
                ['Shows', e.shows],
                ['Proves', e.proves],
                ['Learn', e.learn],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</p>
                  <p className="mt-1 leading-relaxed text-slate-300">{v}</p>
                </div>
              ))}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
