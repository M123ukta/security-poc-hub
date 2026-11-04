import { Link } from 'react-router'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-28 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-amber">404 · No such case</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-slate-100">This page does not exist</h1>
      <p className="mt-4 text-slate-400">The address may be mistyped, or the page may have moved.</p>
      <Link
        to="/"
        className="mt-8 inline-block rounded-lg bg-signal px-5 py-2.5 text-sm font-semibold text-void hover:bg-cyan-300"
      >
        Back to Mission Control
      </Link>
    </section>
  )
}
