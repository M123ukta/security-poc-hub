import { Fragment, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import StatusBadge from './StatusBadge'
import type { Evidence } from './StatusBadge'
import { useMode } from '../context/modeStore'

export interface FlowNode {
  id: string
  label: string
  sub?: string
  learning: string
  engineer: string
  evidence: Evidence
}

export interface FlowLane {
  title: string
  tone: 'signal' | 'amber'
  nodes: FlowNode[]
  /** edges[i] labels the arrow between nodes[i] and nodes[i + 1] */
  edges: string[]
}

/** Clickable architecture diagram: vertical lanes of components with an explanation panel. */
export default function FlowMap({ lanes, note }: { lanes: FlowLane[]; note?: string }) {
  const all = lanes.flatMap((l) => l.nodes)
  const [activeId, setActiveId] = useState(all[0].id)
  const { mode } = useMode()
  const active = all.find((n) => n.id === activeId) ?? all[0]

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className={`grid gap-4 ${lanes.length > 1 ? 'sm:grid-cols-2' : ''}`}>
        {lanes.map((lane) => (
          <div key={lane.title} className="rounded-xl border border-dashed border-line p-4">
            <p
              className={`font-mono text-[11px] uppercase tracking-widest ${lane.tone === 'amber' ? 'text-amber' : 'text-signal'}`}
            >
              {lane.title}
            </p>
            <div className="mt-3 flex flex-col items-stretch">
              {lane.nodes.map((n, i) => {
                const on = n.id === activeId
                return (
                  <Fragment key={n.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setActiveId(n.id)}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        on ? 'border-signal/70 bg-signal/10' : 'border-line bg-panel hover:border-slate-500'
                      }`}
                    >
                      <span className={`block text-sm font-medium ${on ? 'text-signal' : 'text-slate-200'}`}>
                        {n.label}
                      </span>
                      {n.sub && <span className="block font-mono text-[11px] text-slate-500">{n.sub}</span>}
                    </button>
                    {i < lane.nodes.length - 1 && (
                      <div className="flex items-center gap-2 py-1.5 pl-3 text-slate-500">
                        <ArrowDown size={14} aria-hidden="true" />
                        <span className="font-mono text-[11px]">{lane.edges[i]}</span>
                      </div>
                    )}
                  </Fragment>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-xl border border-line bg-panel p-6 lg:sticky lg:top-24" aria-live="polite">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Component</p>
          <StatusBadge kind={active.evidence} />
        </div>
        <h3 className="mt-2 font-display text-xl font-semibold text-slate-100">{active.label}</h3>
        {active.sub && <p className="font-mono text-xs text-signal">{active.sub}</p>}
        <p className="mt-3 leading-relaxed text-slate-300">{mode === 'learning' ? active.learning : active.engineer}</p>
        <p className="mt-4 font-mono text-[11px] text-slate-500">
          {note ?? 'Click any component to inspect it.'} Showing {mode === 'learning' ? 'Learning' : 'Engineer'} view.
        </p>
      </div>
    </div>
  )
}
