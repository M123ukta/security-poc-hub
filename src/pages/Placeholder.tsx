export default function Placeholder({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24">
      <p className="font-mono text-xs uppercase tracking-widest text-signal">Under construction</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-slate-100">{title}</h1>
      <p className="mt-4 text-slate-400">This section is built in a later phase.</p>
    </section>
  )
}