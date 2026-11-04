import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, ShieldAlert } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import { useMode } from '../../context/modeStore'
import { scenarios } from '../../data/configDrift'

const stages = ['Expected', 'Simulated change', 'Detection', 'Assessment', 'Recovery'] as const

const toneText = { alert: 'text-alert', amber: 'text-amber', teal: 'text-teal' }

export default function ScenarioSimulator() {
  const [sid, setSid] = useState(scenarios[0].id)
  const [stage, setStage] = useState(0)
  const { mode } = useMode()
  const s = scenarios.find((x) => x.id === sid) ?? scenarios[0]

  const showActual = stage >= 1
  const showRestored = stage === 4
  const btn =
    'inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm text-slate-300 hover:border-slate-500 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="rounded-xl border border-line bg-panel">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-signal/5 px-4 py-2.5">
        <ShieldAlert size={14} className="text-signal" aria-hidden="true" />
        <p className="text-xs text-signal">Interactive educational simulation: no real infrastructure is modified.</p>
      </div>

      <div role="group" aria-label="Choose a scenario" className="flex flex-wrap gap-2 border-b border-line p-4">
        {scenarios.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === sid}
            onClick={() => {
              setSid(x.id)
              setStage(0)
            }}
            className={`rounded-lg border px-3 py-1.5 text-left text-sm transition-colors ${
              x.id === sid ? 'border-signal/60 bg-signal/10 text-signal' : 'border-line text-slate-400 hover:text-slate-100'
            }`}
          >
            <span className="block font-mono text-[10px] uppercase tracking-wider">{x.short}</span>
            {x.title}
          </button>
        ))}
      </div>

      <div className="p-6">
        <p className="leading-relaxed text-slate-300">{mode === 'learning' ? s.learning : s.engineer}</p>

        {/* Stage tabs */}
        <ol className="mt-5 grid grid-cols-5 gap-1.5" aria-label="Stages">
          {stages.map((label, i) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => setStage(i)}
                aria-current={i === stage ? 'step' : undefined}
                className="group w-full text-left"
              >
                <span className={`block h-1.5 rounded-full ${i <= stage ? 'bg-signal' : 'bg-line group-hover:bg-slate-600'}`} />
                <span
                  className={`mt-1.5 hidden font-mono text-[10px] uppercase tracking-wider sm:block ${
                    i === stage ? 'text-signal' : 'text-slate-500'
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-3 font-mono text-xs text-slate-500 sm:hidden">
          Stage {stage + 1}: {stages[stage]}
        </p>

        {/* Comparison table */}
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[560px] text-left text-sm">
            <caption className="sr-only">Expected versus actual configuration for {s.short}</caption>
            <thead className="bg-void font-mono text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-3 py-2">Setting</th>
                <th scope="col" className="px-3 py-2">Code says (main.tf)</th>
                {showActual && <th scope="col" className="px-3 py-2">Actually running</th>}
                {showRestored && <th scope="col" className="px-3 py-2">After recovery</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {s.rows.map((r) => {
                const changed = r.expected !== r.actual
                return (
                  <tr key={r.key} className={showActual && changed ? 'bg-amber/5' : ''}>
                    <th scope="row" className="px-3 py-2 font-mono text-xs font-normal text-slate-400">
                      {r.key}
                    </th>
                    <td className="px-3 py-2 text-slate-200">{r.expected}</td>
                    {showActual && (
                      <td className={`px-3 py-2 ${changed ? 'font-medium text-amber' : 'text-slate-500'}`}>
                        {r.actual}
                        {changed && r.risk && (
                          <span
                            className={`ml-2 rounded px-1 font-mono text-[10px] ${
                              r.risk === 'HIGH' ? 'bg-alert/15 text-alert' : 'bg-amber/15 text-amber'
                            }`}
                          >
                            {r.risk}
                          </span>
                        )}
                      </td>
                    )}
                    {showRestored && <td className="px-3 py-2 text-teal">{r.restored}</td>}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Stage content */}
        <div className="mt-6 min-h-40" aria-live="polite">
          {stage === 0 && (
            <p className="text-sm leading-relaxed text-slate-400">
              Terraform has applied main.tf. The container matches the approved configuration and state tracks its ID.
              Press <span className="text-slate-200">Next</span> to make the "overnight" change.
            </p>
          )}

          {stage === 1 && (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge kind="verified">From the real script</StatusBadge>
                <code className="font-mono text-xs text-slate-300">{s.command}</code>
              </div>
              <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-lg bg-void p-3 font-mono text-[12px] leading-6 text-teal">
                {s.changes.join('\n')}
              </pre>
              <p className="mt-2 text-sm text-slate-400">Highlighted rows above show what changed. Nobody updated main.tf.</p>
            </div>
          )}

          {stage === 2 && (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge kind={s.detection.evidence} />
                <span className="text-sm text-slate-300">{s.detection.label}</span>
              </div>
              <div className="mt-3 rounded-lg border border-line bg-void p-4 font-mono text-[12.5px] leading-6">
                {s.detection.evidence === 'verified' ? (
                  <p className="text-slate-500">drift-report.md (excerpt)</p>
                ) : (
                  <p className="text-slate-500">Summary, not captured output</p>
                )}
                {s.detection.lines.map((l) => (
                  <p key={l.text} className={l.tone ? toneText[l.tone] : 'text-slate-200'}>
                    {l.text}
                  </p>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">{s.detection.note}</p>
            </div>
          )}

          {stage === 3 && (
            <div className={`rounded-lg border-l-4 border p-4 ${s.severity.tone === 'alert' ? 'border-alert/50 bg-alert/5' : 'border-amber/50 bg-amber/5'}`}>
              <p className={`font-display font-semibold ${toneText[s.severity.tone]}`}>{s.severity.level}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{s.severity.text}</p>
            </div>
          )}

          {stage === 4 && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Recovery</p>
                  <StatusBadge kind={s.recovery.evidence} />
                </div>
                <pre tabIndex={0} className="mt-2 overflow-x-auto rounded-lg bg-void p-3 font-mono text-[12px] leading-6 text-teal">
                  {s.recovery.commands.join('\n')}
                </pre>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{s.recovery.text}</p>
              </div>
              <div className="rounded-lg border border-amber/30 bg-amber/5 p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-amber">Recovery limitation</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{s.limitation}</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => setStage((v) => v - 1)} disabled={stage === 0}>
            <ChevronLeft size={16} aria-hidden="true" /> Previous
          </button>
          <button type="button" className={btn} onClick={() => setStage((v) => v + 1)} disabled={stage === stages.length - 1}>
            Next <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button type="button" className={btn} onClick={() => setStage(0)} disabled={stage === 0}>
            <RotateCcw size={14} aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </div>
  )
}
