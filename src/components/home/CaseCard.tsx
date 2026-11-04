import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import type { PocSummary } from '../../data/pocs'

export default function CaseCard({ poc }: { poc: PocSummary }) {
  return (
    <article className="group flex flex-col rounded-xl border border-line bg-panel p-6 transition-colors hover:border-signal/40">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs tracking-widest text-slate-500">{poc.code}</span>
        <StatusBadge kind={poc.status}>{poc.statusLabel}</StatusBadge>
      </div>

      <h3 className="mt-4 font-display text-2xl font-semibold text-slate-100">{poc.name}</h3>
      <p className="mt-1 font-mono text-xs text-signal">{poc.category}</p>
      <p className="mt-3 text-slate-300">{poc.tagline}</p>

      <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Problem</dt>
          <dd className="mt-1 text-slate-300">{poc.problem}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Detection approach</dt>
          <dd className="mt-1 text-slate-300">{poc.detection}</dd>
        </div>
        <div>
          <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Status</dt>
          <dd className="mt-1 text-slate-400">{poc.statusNote}</dd>
        </div>
      </dl>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technology stack">
        {poc.stack.map((t) => (
          <li key={t} className="rounded border border-line px-2 py-0.5 font-mono text-[11px] text-slate-400">
            {t}
          </li>
        ))}
      </ul>

      <Link
        to={poc.route}
        className="mt-6 inline-flex items-center gap-2 self-start rounded-lg bg-signal/10 px-4 py-2 text-sm font-medium text-signal transition-colors hover:bg-signal/20"
      >
        Open case file
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </article>
  )
}