import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ChevronDown, Search } from 'lucide-react'
import { SectionHeading } from '../components/ui/Section'
import { glossary } from '../data/glossary'
import type { GlossaryCategory } from '../data/glossary'

const categories: ('All' | GlossaryCategory)[] = ['All', 'Deception', 'Application security', 'Infrastructure', 'Container security', 'DevSecOps', 'Operations']

export default function Glossary() {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<(typeof categories)[number]>('All')
  const [open, setOpen] = useState<string | null>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return glossary.filter(
      (g) =>
        (cat === 'All' || g.category === cat) &&
        (!q || g.term.toLowerCase().includes(q) || g.short.toLowerCase().includes(q)),
    )
  }, [query, cat])

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <SectionHeading
        level={1}
        kicker="Concept explorer"
        title="Glossary"
        intro="Every technical term used in the case files, in plain language, with a real example from the POCs and a link to where it appears."
      />

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search terms</span>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, e.g. state, CSRF, SAST, CVE"
            className="w-full rounded-lg border border-line bg-panel py-2.5 pl-9 pr-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-signal"
          />
        </label>
      </div>
      <div role="group" aria-label="Filter by category" className="mt-3 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
              cat === c ? 'border-signal/60 bg-signal/10 text-signal' : 'border-line text-slate-400 hover:text-slate-100'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="mt-6 font-mono text-xs text-slate-500" aria-live="polite">
        {results.length} term{results.length === 1 ? '' : 's'}
      </p>

      <ul className="mt-3 space-y-2">
        {results.map((g) => {
          const isOpen = open === g.term
          const panelId = `term-${g.term.replace(/\W+/g, '-').toLowerCase()}`
          return (
            <li key={g.term} className="rounded-xl border border-line bg-panel">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : g.term)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left"
              >
                <span>
                  <span className="block font-display text-lg font-semibold text-slate-100">{g.term}</span>
                  <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-signal">{g.category}</span>
                  <span className="mt-2 block text-sm leading-relaxed text-slate-400">{g.short}</span>
                </span>
                <ChevronDown
                  size={18}
                  className={`mt-1 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div id={panelId} className="border-t border-line px-4 pb-4 pt-3">
                  <p className="text-sm text-slate-300">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">In this lab: </span>
                    {g.example}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {g.links.map((l) => (
                      <Link
                        key={l.to}
                        to={l.to}
                        className="rounded-md bg-signal/10 px-2.5 py-1 text-xs text-signal hover:bg-signal/20"
                      >
                        {l.label} →
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {results.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-line p-6 text-center text-sm text-slate-400">
          No terms match. Try a shorter search or another category.
        </p>
      )}
    </div>
  )
}
