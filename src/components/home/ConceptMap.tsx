import { useState } from 'react'
import { EyeOff, FileSearch, Radar, RotateCcw } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import StatusBadge from '../StatusBadge'
import type { Evidence } from '../StatusBadge'
import { useMode } from '../../context/modeStore'

type StageId = 'deceive' | 'detect' | 'investigate' | 'recover'

interface Stage {
  id: StageId
  label: string
  icon: LucideIcon
  question: string
  learning: string
  engineer: string
  coverage: { poc: string; text: string; evidence: Evidence }[]
}

const stages: Stage[] = [
  {
    id: 'deceive',
    label: 'Deceive',
    icon: EyeOff,
    question: 'Can we make an intruder reveal themselves?',
    learning:
      'Leave a fake key where no legitimate person ever needs to look. Honest users never touch it, so any use of it deserves investigation.',
    engineer:
      'HT-001 is an AWS API key Canarytoken kept in a separate lab directory of a private repository. The DemoPay application never references it.',
    coverage: [{ poc: 'Honeytoken', text: 'HT-001 planted, separate from the payment app', evidence: 'verified' }],
  },
  {
    id: 'detect',
    label: 'Detect',
    icon: Radar,
    question: 'How do we notice something is wrong?',
    learning:
      'Detection means noticing when reality differs from what should be happening: a decoy key being used, a server setting changing, risky code being introduced, or a vulnerable package appearing in an image.',
    engineer:
      'Honeytoken: Canarytokens records the AWS API call and emails an alert. Drift: terraform plan refreshes real Docker state; drift_report.py compares it with the code plus a docker inspect inventory and exits 2 on drift. The SAST and container-scanning case files explain Semgrep and Trivy detection using labelled examples and imported reports.',
    coverage: [
      { poc: 'Honeytoken', text: 'Alert received after sts get-caller-identity', evidence: 'verified' },
      { poc: 'Config Drift', text: 'Deleted container detected (Scenario 3 report)', evidence: 'verified' },
      { poc: 'SAST · Semgrep', text: 'Potential unsafe code pattern in the interactive example', evidence: 'simulation' },
      { poc: 'Container scan · Trivy', text: 'Illustrative image findings; real JSON reports can be imported', evidence: 'simulation' },
    ],
  },
  {
    id: 'investigate',
    label: 'Investigate',
    icon: FileSearch,
    question: 'What happened, and is it really a threat?',
    learning:
      'An alert is a starting point, not a verdict. Investigators check when, how and by whom, and compare it with what was expected.',
    engineer:
      'Honeytoken: alert metadata (event name, user agent, time) was correlated with the controlled test in incident report INC-001. Drift: docker ps -a and terraform state list revealed which container Terraform actually tracked.',
    coverage: [
      { poc: 'Honeytoken', text: 'Event correlation documented in INC-001', evidence: 'verified' },
      { poc: 'Config Drift', text: 'State vs container inspection (Scenario 2)', evidence: 'reported' },
    ],
  },
  {
    id: 'recover',
    label: 'Recover',
    icon: RotateCcw,
    question: 'How do we get back to a known-good state?',
    learning:
      'Recovery puts things back the way they were approved. Sometimes a tool can fix it automatically; sometimes an engineer must step in first.',
    engineer:
      'terraform apply restores drifted settings in place (Scenario 1) or recreates a missing container (Scenario 3). Scenario 2 needed a manual step: remove the replacement container holding the name, then apply.',
    coverage: [
      { poc: 'Config Drift', text: 'Container recreated: new container ID in state', evidence: 'verified' },
      { poc: 'Honeytoken', text: 'Containment and recovery not yet documented', evidence: 'pending' },
    ],
  },
]

export default function ConceptMap() {
  const [active, setActive] = useState<StageId>('detect')
  const { mode } = useMode()
  const stage = stages.find((s) => s.id === active) ?? stages[0]

  return (
    <div>
      <div className="relative grid grid-cols-2 gap-3 md:grid-cols-4">
        <div aria-hidden="true" className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-line md:block" />
        {stages.map((s, i) => {
          const Icon = s.icon
          const on = s.id === active
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(s.id)}
              className={`relative flex flex-col items-center rounded-xl border px-3 py-4 text-center transition-colors ${
                on ? 'border-signal/60 bg-signal/10' : 'border-line bg-panel hover:border-slate-500'
              }`}
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-full border ${
                  on ? 'border-signal bg-void text-signal' : 'border-line bg-void text-slate-400'
                }`}
              >
                <Icon size={17} aria-hidden="true" />
              </span>
              <span className="mt-2 font-mono text-[10px] text-slate-500">0{i + 1}</span>
              <span className={`font-display text-lg font-semibold ${on ? 'text-signal' : 'text-slate-200'}`}>
                {s.label}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-4 grid gap-6 rounded-xl border border-line bg-panel p-6 md:grid-cols-[1.4fr_1fr]" aria-live="polite">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-signal">{stage.label}</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-slate-100">{stage.question}</h3>
          <p className="mt-3 leading-relaxed text-slate-300">{mode === 'learning' ? stage.learning : stage.engineer}</p>
          <p className="mt-3 font-mono text-[11px] text-slate-500">
            Showing {mode === 'learning' ? 'Learning' : 'Engineer'} mode explanation. Switch modes in the top bar.
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Demonstrated by</p>
          <ul className="mt-2 space-y-2">
            {stage.coverage.map((c) => (
              <li key={c.poc} className="rounded-lg border border-line bg-void p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-200">{c.poc}</span>
                  <StatusBadge kind={c.evidence} />
                </div>
                <p className="mt-1 text-sm text-slate-400">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}