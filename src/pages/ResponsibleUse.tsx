import { EyeOff, FileLock2, KeyRound, Network, ScrollText, ServerCog, ShieldCheck, Users, FlaskConical, Mail } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { evidenceMeaning } from '../components/evidenceMeaning'
import type { Evidence } from '../components/StatusBadge'
import { InfoCard, SectionHeading } from '../components/ui/Section'

const principles = [
  { icon: ShieldCheck, title: 'Authorised testing only', text: 'Trigger honeytokens and run drift simulations only on systems and accounts you own or have written permission to test.' },
  { icon: FlaskConical, title: 'Safe lab environments', text: 'Both POCs run locally: DemoPay on 127.0.0.1:5000 and payments-web on 127.0.0.1:8081. The simulation scripts delete containers, so use a disposable environment.' },
  { icon: KeyRound, title: 'Credential protection', text: 'HT-001 is a decoy with no useful permissions. Its values are never published, and no real credential was ever used in testing.' },
  { icon: FileLock2, title: 'Secrets management', text: 'The Flask secret key comes from an environment variable generated per session. .env files, state files and reports are git-ignored.' },
  { icon: Network, title: 'Network exposure', text: 'Everything binds to localhost by design. Scenario 2 demonstrates why a 0.0.0.0 binding is treated as HIGH risk.' },
  { icon: ScrollText, title: 'Logging and monitoring', text: 'Detection here is an email alert and an on-demand report. Neither is continuous monitoring, and the site does not claim otherwise.' },
  { icon: ServerCog, title: 'Infrastructure ownership', text: 'The drift POC lists unrelated containers but never stops, deletes or adopts them. Ownership must be established before acting.' },
  { icon: EyeOff, title: 'Data privacy', text: 'IP addresses, account IDs, ARNs, local paths, container names from other projects and database contents are withheld from this site.' },
  { icon: Users, title: 'Reproducibility', text: 'Every case file includes the exact commands used, expected results, known errors and cleanup, so results can be checked independently.' },
  { icon: Mail, title: 'Responsible disclosure', text: 'If you find a real vulnerability while reproducing these labs in someone else’s system, report it privately to its owner; do not publish or exploit it.' },
]

const matrix: { feature: string; status: Evidence; note: string }[] = [
  { feature: 'Honeytoken trigger and Canarytokens email alert', status: 'verified', note: 'Documented in detection evidence and INC-001' },
  { feature: 'DemoPay validation, CSRF and fail-closed secret', status: 'verified', note: 'Read from app.py and templates' },
  { feature: 'Drift detection report for a deleted container', status: 'verified', note: 'Real drift-report.md, plan and state files' },
  { feature: 'Scenario 1 and 2 detection and recovery', status: 'verified', note: 'Terminal output captured on 4 November 2026' },
  { feature: 'Scenario 2 inspection commands (docker ps -a, state list)', status: 'reported', note: 'Described by the author; output not captured' },
  { feature: 'Payment simulator, scenario simulator, timelines', status: 'simulation', note: 'Run only in your browser' },
  { feature: 'Honeytoken containment and recovery', status: 'pending', note: 'Marked Pending in INC-001' },
  { feature: 'Scheduled GitLab CI drift check and issue creation', status: 'pending', note: 'Configured; runs not yet evidenced' },
  { feature: 'Real-time monitoring, production alerting, automated response', status: 'future', note: 'Not implemented' },
  { feature: 'Cloud deployment (e.g. Azure), AI-based detection, attack feeds', status: 'future', note: 'Not implemented' },
]

export default function ResponsibleUse() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeading
        level={1}
        kicker="Ethics & boundaries"
        title="Responsible security demonstrations"
        intro="These labs show how attacks are detected and recovered from. They are designed to be safe, honest and reproducible, and they should be used that way."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {principles.map((p) => {
          const Icon = p.icon
          return (
            <div key={p.title} className="rounded-xl border border-line bg-panel p-5">
              <Icon size={20} className="text-signal" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-semibold text-slate-100">{p.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{p.text}</p>
            </div>
          )
        })}
      </div>

      <h2 className="mt-16 font-display text-2xl font-semibold text-slate-100">What is real, simulated or future</h2>
      <p className="mt-2 max-w-3xl text-slate-400">
        A feature is never claimed as implemented just because it is described on this site.
      </p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-panel font-mono text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">Capability</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Basis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {matrix.map((m) => (
              <tr key={m.feature}>
                <td className="px-4 py-3 text-slate-200">{m.feature}</td>
                <td className="px-4 py-3">
                  <StatusBadge kind={m.status} />
                </td>
                <td className="px-4 py-3 text-slate-400">{m.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <InfoCard title="Label meanings">
          <dl className="space-y-2.5">
            {(Object.keys(evidenceMeaning) as Evidence[]).map((k) => (
              <div key={k} className="flex gap-3">
                <dt className="w-24 shrink-0">
                  <StatusBadge kind={k} />
                </dt>
                <dd>{evidenceMeaning[k]}</dd>
              </div>
            ))}
          </dl>
        </InfoCard>
        <InfoCard title="What this site never publishes">
          <ul className="list-disc space-y-1.5 pl-4">
            <li>Secret keys, decoy credential values or access tokens</li>
            <li>Database contents or full incident emails</li>
            <li>IP addresses, account IDs, ARNs or local machine paths</li>
            <li>Names, images or ports of unrelated containers</li>
            <li>The private implementation repositories</li>
          </ul>
        </InfoCard>
      </div>
    </div>
  )
}
