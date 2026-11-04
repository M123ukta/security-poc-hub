import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { BookOpen, Menu, ShieldHalf, Wrench, X } from 'lucide-react'
import { useMode } from '../context/modeStore'

const links = [
  { to: '/', label: 'Mission Control' },
  { to: '/cases', label: 'Case Files' },
  { to: '/glossary', label: 'Glossary' },
  { to: '/responsible-use', label: 'Responsible Use' },
  { to: '/about', label: 'About' },
]

function ModeSwitch() {
  const { mode, setMode } = useMode()
  const base =
    'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors'
  const active = 'bg-signal/15 text-signal'
  const idle = 'text-slate-400 hover:text-slate-100'

  return (
    <div role="group" aria-label="Explanation depth" className="flex rounded-lg border border-line bg-void p-0.5">
      <button
        type="button"
        aria-pressed={mode === 'learning'}
        onClick={() => setMode('learning')}
        className={`${base} ${mode === 'learning' ? active : idle}`}
      >
        <BookOpen size={13} aria-hidden="true" /> Learning
      </button>
      <button
        type="button"
        aria-pressed={mode === 'engineer'}
        onClick={() => setMode('engineer')}
        className={`${base} ${mode === 'engineer' ? active : idle}`}
      >
        <Wrench size={13} aria-hidden="true" /> Engineer
      </button>
    </div>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-2 text-sm transition-colors ${
      isActive ? 'text-signal' : 'text-slate-400 hover:text-slate-100'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-void/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" onClick={close} className="flex items-center gap-2">
          <ShieldHalf size={22} className="text-signal" aria-hidden="true" />
          <span className="font-display text-base font-semibold tracking-tight text-slate-100">
            Security POC Hub
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <ModeSwitch />
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="rounded-md p-2 text-slate-300 hover:bg-panel lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-void px-4 pb-4 lg:hidden">
          <div className="flex flex-col py-2">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={close} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="sm:hidden">
            <ModeSwitch />
          </div>
        </div>
      )}
    </header>
  )
}