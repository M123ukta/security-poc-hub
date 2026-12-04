import { Link } from 'react-router'
import { ArrowRight, BookOpen, ClipboardCheck, FlaskConical, Network } from 'lucide-react'
import { useMode } from '../context/modeStore'
import { pocs } from '../data/pocs'
import CaseCard from '../components/home/CaseCard'
import ConceptMap from '../components/home/ConceptMap'
import StatusBadge from '../components/StatusBadge'
import { evidenceMeaning } from '../components/evidenceMeaning'
import type { Evidence } from '../components/StatusBadge'

// Real excerpt from drift-report.md (Scenario 3). Not invented output.
const reportExcerpt = [
  { t: '# Config drift report', c: 'text-slate-200' },
  { t: 'Checked: 2026-11-03 14:45', c: 'text-slate-500' },
  { t: '**Drift found:** 1 managed resource(s), 31 unmanaged.', c: 'text-amber' },
  { t: '## docker_container.web', c: 'text-slate-200' },
  { t: 'Resource is **missing**: it was deleted outside the code.', c: 'text-alert' },
  { t: '## What `terraform apply` would do to fix it', c: 'text-slate-200' },
  { t: '- `docker_container.web`: create', c: 'text-teal' },
]

const stats = [
  { n: '04', label: 'Case files in the hub' },
  { n: '02', label: 'Locally demonstrated POCs' },
  { n: '03', label: 'Drift scenarios reproduced' },
  { n: '00', label: 'Production systems: lab only' },
]

const approach = [
  { icon: BookOpen, title: 'Understand', text: 'Start with a plain-language briefing and an everyday analogy.' },
  { icon: Network, title: 'Explore', text: 'Click through system maps to see how each part fits together.' },
  { icon: FlaskConical, title: 'Simulate', text: 'Replay real scenarios safely in your browser, step by step.' },
  { icon: ClipboardCheck, title: 'Verify', text: 'Inspect actual evidence, then test yourself with a quick check.' },
]

const stack = [
  { group: 'Honeytoken POC', items: ['Python', 'Flask', 'Flask-WTF', 'SQLite', 'Canarytokens', 'AWS CLI (trigger test)'] },
  { group: 'Config Drift POC', items: ['Terraform 1.17', 'kreuzwerker/docker 3.9', 'Docker', 'Bash', 'Python', 'GitLab CI'] },
  { group: 'Scanner learning cases', items: ['Semgrep SAST', 'Trivy', 'CVE triage', 'JSON report import'] },
  { group: 'This website', items: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'GitHub Pages'] },
]

const legend: Evidence[] = ['verified', 'reported', 'simulation', 'conceptual', 'pending', 'future']

function SectionHeading({ kicker, title, intro }: { kicker: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="font-mono text-xs uppercase tracking-widest text-signal">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-slate-100">{title}</h2>
      {intro && <p className="mt-3 text-slate-400">{intro}</p>}
    </div>
  )
}

export default function Home() {
  const { mode } = useMode()

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, #1E2A3F66 1px, transparent 1px), linear-gradient(to bottom, #1E2A3F66 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at 30% 0%, black 20%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 30% 0%, black 20%, transparent 70%)',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-20 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-28">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-signal">
              Security research lab · {pocs.length} case files open
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-slate-100 sm:text-5xl">
              Security is not just about preventing attacks.{' '}
              <span className="text-signal">It is about detecting, understanding, and recovering from them.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-300">
              {mode === 'learning'
                ? 'Explore two locally demonstrated security experiments and two interactive scanner case files. See how risks are detected, investigated and addressed, with explanations that do not assume a security background.'
                : 'Two working local proofs-of-concept: credential-exposure detection with a Canarytoken, and Terraform-based drift detection and recovery on Docker. Two additional learning cases explain Semgrep SAST and Trivy image scanning, with JSON report import. Real evidence is labelled separately from simulations.'}
            </p>
            <p className="mt-4 font-mono text-sm text-slate-500">
              Explore the attack · Understand the detection · Learn the recovery
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/cases"
                className="inline-flex items-center gap-2 rounded-lg bg-signal px-5 py-2.5 text-sm font-semibold text-void transition-colors hover:bg-cyan-300"
              >
                Open the case files <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => document.getElementById('approach')?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-lg border border-line px-5 py-2.5 text-sm text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100"
              >
                How this lab works
              </button>
            </div>
          </div>

          {/* Evidence panel: real report excerpt */}
          <figure className="overflow-hidden rounded-xl border border-line bg-panel shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
                <span className="h-2.5 w-2.5 rounded-full bg-line" />
              </div>
              <span className="font-mono text-[11px] text-slate-500">drift-report.md</span>
              <StatusBadge kind="verified">Real output</StatusBadge>
            </div>
            <pre tabIndex={0} className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed">
              {reportExcerpt.map((l) => (
                <div key={l.t} className={l.c}>
                  {l.t}
                </div>
              ))}
            </pre>
            <figcaption className="border-t border-line px-4 py-3 text-xs text-slate-500">
              Excerpt from Case 02, Scenario 3: the managed container was deleted outside Terraform. The 31 unmanaged
              entries are unrelated lab containers, not incidents, and their details are withheld.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* STATS */}
      <section aria-label="Lab at a glance" className="border-b border-line">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-line px-4 py-6 [&:not(:last-child)]:md:border-r">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block font-display text-3xl font-semibold text-slate-100">{s.n}</span>
                <span className="mt-1 block text-sm text-slate-400">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* CONCEPT MAP */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <SectionHeading
          kicker="Security lifecycle"
          title="Four questions every security team asks"
          intro="Click a stage to see what it means and which experiment demonstrates it. Honest labels show what is proven and what is still pending."
        />
        <div className="mt-10">
          <ConceptMap />
        </div>
      </section>

      {/* CASE FILES */}
      <section className="border-y border-line bg-panel/40">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <SectionHeading kicker="Featured experiments" title="Open a case file" />
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {pocs.map((p) => (
              <CaseCard key={p.code} poc={p} />
            ))}
          </div>
        </div>
      </section>

      {/* LEARNING APPROACH */}
      <section id="approach" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20">
        <SectionHeading
          kicker="How this lab works"
          title="Learn it the way investigators do"
          intro="Every case file follows the same path. Use Learning mode for plain-language explanations, or Engineer mode for code, commands and internals."
        />
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {approach.map((a, i) => {
            const Icon = a.icon
            return (
              <li key={a.title} className="rounded-xl border border-line bg-panel p-5">
                <div className="flex items-center justify-between">
                  <Icon size={20} className="text-signal" aria-hidden="true" />
                  <span className="font-mono text-xs text-slate-600">0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">{a.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{a.text}</p>
              </li>
            )
          })}
        </ol>

        <div className="mt-10 rounded-xl border border-line p-6">
          <h3 className="font-display text-lg font-semibold text-slate-100">Evidence labels</h3>
          <p className="mt-1 text-sm text-slate-400">
            Nothing on this site is claimed as implemented just because it is described.
          </p>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {legend.map((k) => (
              <div key={k}>
                <dt>
                  <StatusBadge kind={k} />
                </dt>
                <dd className="mt-1.5 text-sm text-slate-400">{evidenceMeaning[k]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <SectionHeading kicker="Under the hood" title="Technologies used" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {stack.map((g) => (
              <div key={g.group}>
                <h3 className="font-mono text-xs uppercase tracking-wider text-slate-500">{g.group}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((t) => (
                    <li key={t} className="rounded border border-line bg-panel px-2.5 py-1 text-sm text-slate-300">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}