import type { ReactNode } from 'react'

export type Evidence = 'verified' | 'reported' | 'simulation' | 'conceptual' | 'pending' | 'future'

const styles: Record<Evidence, { label: string; cls: string }> = {
  verified: { label: 'Verified', cls: 'border-teal/40 bg-teal/10 text-teal' },
  reported: { label: 'Reported', cls: 'border-sky-400/40 bg-sky-400/10 text-sky-300' },
  simulation: { label: 'Simulation', cls: 'border-signal/40 bg-signal/10 text-signal' },
  conceptual: { label: 'Conceptual', cls: 'border-slate-500/40 bg-slate-500/10 text-slate-300' },
  pending: { label: 'Pending', cls: 'border-amber/40 bg-amber/10 text-amber' },
  future: { label: 'Future', cls: 'border-violet-400/40 bg-violet-400/10 text-violet-300' },
}


export default function StatusBadge({ kind, children }: { kind: Evidence; children?: ReactNode }) {
  const s = styles[kind]
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${s.cls}`}
    >
      {children ?? s.label}
    </span>
  )
}