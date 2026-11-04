import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import StatusBadge from './StatusBadge'
import type { Evidence } from './StatusBadge'
import { useMode } from '../context/modeStore'

export interface TimelineStep {
  title: string
  actor: string
  body: string
  /** Extra technical detail, shown in Engineer mode. */
  detail?: string
  command?: string
  evidence: Evidence
}

export interface TimelineTrack {
  id: string
  label: string
  summary: string
  steps: TimelineStep[]
}

export default function Timeline({ tracks, label = 'Choose a path' }: { tracks: TimelineTrack[]; label?: string }) {
  const [trackId, setTrackId] = useState(tracks[0].id)
  const [index, setIndex] = useState(0)
  const { mode } = useMode()

  const track = tracks.find((t) => t.id === trackId) ?? tracks[0]
  const step = track.steps[index]
  const last = track.steps.length - 1

  function choose(id: string) {
    setTrackId(id)
    setIndex(0)
  }

  const btn =
    'inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="rounded-xl border border-line bg-panel">
      {tracks.length > 1 && (
        <div role="group" aria-label={label} className="flex flex-wrap gap-2 border-b border-line p-4">
          {tracks.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.id === trackId}
              onClick={() => choose(t.id)}
              className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                t.id === trackId
                  ? 'border-signal/60 bg-signal/10 text-signal'
                  : 'border-line text-slate-400 hover:text-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="p-6">
        <p className="text-sm text-slate-400">{track.summary}</p>

        <ol className="mt-5 flex gap-1.5" aria-label="Progress">
          {track.steps.map((s, i) => (
            <li key={i} className="flex-1">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to step ${i + 1}: ${s.title}`}
                aria-current={i === index ? 'step' : undefined}
                className={`block h-1.5 w-full rounded-full transition-colors ${i <= index ? 'bg-signal' : 'bg-line hover:bg-slate-600'}`}
              />
            </li>
          ))}
        </ol>

        <div className="mt-6 min-h-44" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-500">
              STEP {index + 1} / {track.steps.length}
            </span>
            <span className="font-mono text-xs text-signal">· {step.actor}</span>
            <StatusBadge kind={step.evidence} />
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold text-slate-100">{step.title}</h3>
          <p className="mt-2 leading-relaxed text-slate-300">{step.body}</p>
          {mode === 'engineer' && step.detail && (
            <p className="mt-3 rounded-lg border border-line bg-void p-3 text-sm leading-relaxed text-slate-300">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Engineer detail · </span>
              {step.detail}
            </p>
          )}
          {step.command && (
            <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-lg bg-void p-3 font-mono text-[12.5px] text-teal">
              {step.command}
            </pre>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => setIndex((i) => i - 1)} disabled={index === 0}>
            <ChevronLeft size={16} aria-hidden="true" /> Previous
          </button>
          <button type="button" className={btn} onClick={() => setIndex((i) => i + 1)} disabled={index === last}>
            Next <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button type="button" className={btn} onClick={() => setIndex(0)} disabled={index === 0}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </div>
  )
}
