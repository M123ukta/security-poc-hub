import { FolderPlus } from 'lucide-react'
import CaseCard from '../components/home/CaseCard'
import StatusBadge from '../components/StatusBadge'
import type { Evidence } from '../components/StatusBadge'
import { SectionHeading } from '../components/ui/Section'
import { pocs } from '../data/pocs'

const compare: { label: string; ht: [string, Evidence]; cd: [string, Evidence] }[] = [
  { label: 'Security problem', ht: ['Silent use of leaked credentials', 'verified'], cd: ['Unreviewed changes to infrastructure', 'verified'] },
  { label: 'Trigger', ht: ['aws sts get-caller-identity with HT-001', 'verified'], cd: ['simulate-overnight-change.sh 1 | 2 | 3', 'verified'] },
  { label: 'Detection', ht: ['Canarytokens email alert (external)', 'verified'], cd: ['terraform plan + Docker inventory → drift report', 'verified'] },
  { label: 'Investigation', ht: ['Alert metadata correlated in INC-001', 'verified'], cd: ['docker ps -a, terraform state list', 'reported'] },
  { label: 'Recovery', ht: ['Containment and recovery not yet documented', 'pending'], cd: ['terraform apply (manual step in Scenario 2)', 'verified'] },
  { label: 'Automation', ht: ['None beyond the provider’s alert', 'verified'], cd: ['GitLab CI job configured, runs not yet evidenced', 'pending'] },
]

export default function Cases() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeading
        level={1}
        kicker="Case files"
        title="Every proof-of-concept in the lab"
        intro="Each case file follows the same structure: briefing, system map, interactive investigation, real evidence, lessons learned and a reproduction guide."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {pocs.map((p) => (
          <CaseCard key={p.code} poc={p} />
        ))}
      </div>

      <div className="mt-6 flex items-center gap-4 rounded-xl border border-dashed border-line p-6 text-slate-400">
        <FolderPlus size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
        <p className="text-sm">
          New case files are added here only once their implementation exists and has been audited. Nothing is listed in
          advance.
        </p>
      </div>

      <h2 className="mt-16 font-display text-2xl font-semibold text-slate-100">Side by side</h2>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-panel font-mono text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3"></th>
              <th scope="col" className="px-4 py-3">Case 01 · Honeytoken</th>
              <th scope="col" className="px-4 py-3">Case 02 · Config Drift</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {compare.map((r) => (
              <tr key={r.label}>
                <th scope="row" className="px-4 py-3 font-mono text-xs font-normal text-slate-500">
                  {r.label}
                </th>
                {[r.ht, r.cd].map(([text, ev], i) => (
                  <td key={i} className="px-4 py-3 text-slate-300">
                    <span className="mr-2">{text}</span>
                    <StatusBadge kind={ev} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
