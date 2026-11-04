import type { ReactNode } from 'react'

export function SectionHeading({
  kicker,
  title,
  intro,
  level = 2,
}: {
  kicker: string
  title: string
  intro?: ReactNode
  /** Use 1 when the heading is the page title. */
  level?: 1 | 2
}) {
  const Tag = level === 1 ? 'h1' : 'h2'
  return (
    <div className="max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-widest text-signal">{kicker}</p>
      <Tag className="mt-2 font-display text-2xl font-semibold text-slate-100 sm:text-3xl">{title}</Tag>
      {intro && <p className="mt-3 leading-relaxed text-slate-400">{intro}</p>}
    </div>
  )
}

/** A documentation section that the in-page navigation can scroll to. */
export function Section({
  id,
  kicker,
  title,
  intro,
  children,
}: {
  id: string
  kicker: string
  title: string
  intro?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-14 first:border-t-0 first:pt-0">
      <SectionHeading kicker={kicker} title={title} intro={intro} />
      <div className="mt-8">{children}</div>
    </section>
  )
}

/** Highlighted note box. */
export function Callout({
  tone = 'signal',
  title,
  children,
}: {
  tone?: 'signal' | 'amber' | 'alert'
  title: string
  children: ReactNode
}) {
  const tones = {
    signal: 'border-signal/40 bg-signal/5 text-signal',
    amber: 'border-amber/40 bg-amber/5 text-amber',
    alert: 'border-alert/40 bg-alert/5 text-alert',
  }
  return (
    <div className={`rounded-xl border-l-4 border p-5 ${tones[tone]}`}>
      <p className="font-display font-semibold">{title}</p>
      <div className="mt-1.5 text-sm leading-relaxed text-slate-300">{children}</div>
    </div>
  )
}

/** Simple card used for lists of explanations. */
export function InfoCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <h3 className="font-display text-lg font-semibold text-slate-100">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed text-slate-400">{children}</div>
    </div>
  )
}
