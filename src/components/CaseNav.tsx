import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

export interface NavItem {
  id: string
  label: string
}

/** Sticky "on this page" index. Highlights the section currently on screen. */
export default function CaseNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id)
  const { search } = useLocation()

  // Deep links such as #/cases/honeytoken?section=detection (used by the glossary).
  // The delay lets the layout's scroll-to-top run first.
  useEffect(() => {
    const target = new URLSearchParams(search).get('section')
    if (!target) return
    const t = setTimeout(() => document.getElementById(target)?.scrollIntoView(), 120)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => e !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-90px 0px -65% 0px' },
    )
    els.forEach((e) => observer.observe(e))
    return () => observer.disconnect()
  }, [items])

  function go(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav aria-label="On this page" className="lg:sticky lg:top-24">
      <p className="hidden font-mono text-[11px] uppercase tracking-widest text-slate-500 lg:block">On this page</p>
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:mt-3 lg:flex-col lg:overflow-visible lg:px-0">
        {items.map((i) => (
          <li key={i.id} className="shrink-0">
            <button
              type="button"
              onClick={() => go(i.id)}
              aria-current={active === i.id ? 'location' : undefined}
              className={`w-full whitespace-nowrap rounded-md border-l-2 px-3 py-1.5 text-left text-sm transition-colors ${
                active === i.id
                  ? 'border-signal bg-signal/5 text-signal'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              {i.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
