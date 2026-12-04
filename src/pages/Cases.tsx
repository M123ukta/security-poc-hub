import { FolderPlus } from 'lucide-react'
import CaseCard from '../components/home/CaseCard'
import StatusBadge from '../components/StatusBadge'
import type { Evidence } from '../components/StatusBadge'
import { SectionHeading } from '../components/ui/Section'
import { pocs } from '../data/pocs'

const comparison: { label: string; cells: [string, Evidence][] }[] = [
  {
    label: 'Security problem',
    cells: [
      ['Silent use of leaked credentials', 'verified'],
      ['Unreviewed infrastructure changes', 'verified'],
      ['Unsafe source-code patterns', 'simulation'],
      ['Vulnerable image packages', 'simulation'],
    ],
  },
  {
    label: 'Primary tool',
    cells: [
      ['Canarytokens', 'verified'],
      ['Terraform + Docker', 'verified'],
      ['Semgrep', 'conceptual'],
      ['Trivy', 'conceptual'],
    ],
  },
  {
    label: 'Evidence shown here',
    cells: [
      ['Real trigger and alert evidence', 'verified'],
      ['Local scenarios and drift reports', 'verified'],
      ['Interactive example + JSON report importer', 'simulation'],
      ['Interactive image model + JSON report importer', 'simulation'],
    ],
  },
  {
    label: 'Live scanner execution from website',
    cells: [
      ['External provider alert', 'reported'],
      ['Not executed by static website', 'conceptual'],
      ['Not executed by static website', 'pending'],
      ['Not executed by static website', 'pending'],
    ],
  },
]

export default function Cases() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16">
      <SectionHeading
        level={1}
        kicker="Case files"
        title="Every proof-of-concept in the hub"
        intro="Each case file follows a consistent structure: briefing, system map, interactive investigation or lab, evidence boundaries, lessons learned and a reproduction guide."
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {pocs.map((p) => <CaseCard key={p.code} poc={p} />)}
      </div>

      <div className="mt-6 flex items-center gap-4 rounded-xl border border-dashed border-line p-6 text-slate-400">
        <FolderPlus size={22} className="shrink-0 text-slate-600" aria-hidden="true" />
        <p className="text-sm">New case files are added with an explicit evidence status. Interactive learning examples are labelled separately from verified implementation evidence.</p>
      </div>

      <h2 className="mt-16 font-display text-2xl font-semibold text-slate-100">Side by side</h2>
      <p className="mt-2 text-sm text-slate-400">The table distinguishes demonstrated evidence from educational examples and planned live integrations.</p>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-panel font-mono text-[11px] uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">Dimension</th>
              {pocs.map((p) => <th scope="col" key={p.code} className="px-4 py-3">{p.code} · {p.name}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {comparison.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="px-4 py-3 font-mono text-xs font-normal text-slate-500">{row.label}</th>
                {row.cells.map(([text, evidence], i) => (
                  <td key={i} className="px-4 py-3 text-slate-300">
                    <span className="mr-2">{text}</span><StatusBadge kind={evidence} />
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
