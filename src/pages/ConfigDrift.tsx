import { Link } from 'react-router'
import { ArrowLeft, Check, Lock, TriangleAlert, X } from 'lucide-react'
import { useMode } from '../context/modeStore'
import StatusBadge from '../components/StatusBadge'
import CaseNav from '../components/CaseNav'
import CodeBlock from '../components/CodeBlock'
import FlowMap from '../components/FlowMap'
import Timeline from '../components/Timeline'
import Quiz from '../components/Quiz'
import ScenarioSimulator from '../components/drift/ScenarioSimulator'
import EvidenceBrowser from '../components/drift/EvidenceBrowser'
import { Callout, InfoCard, Section } from '../components/ui/Section'
import { snippets } from '../data/configDriftCode'
import {
  algorithm,
  commonErrors,
  concepts,
  conflictTrack,
  desiredConfig,
  files,
  flowLanes,
  futureEnhancements,
  lessons,
  limitations,
  quiz,
  recoveryProcedures,
  reproSteps,
  sections,
  stateVsDocker,
  unmanagedStats,
} from '../data/configDrift'

function List({ items, tone }: { items: string[]; tone: string }) {
  return (
    <ul className="space-y-2 text-sm text-slate-300">
      {items.map((t) => (
        <li key={t} className="flex gap-2">
          <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${tone}`} aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
      <dd className="mt-1 leading-relaxed text-slate-300">{v}</dd>
    </div>
  )
}

export default function ConfigDrift() {
  const { mode } = useMode()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/cases" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-signal">
        <ArrowLeft size={14} aria-hidden="true" /> All case files
      </Link>

      <header className="mt-6 border-b border-line pb-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs tracking-widest text-slate-500">CASE 02</span>
          <StatusBadge kind="verified">Demonstrated locally</StatusBadge>
          <StatusBadge kind="pending">CI runs not yet evidenced</StatusBadge>
        </div>
        <h1 className="mt-3 font-display text-4xl font-semibold text-slate-100 sm:text-5xl">
          Configuration Drift Detection &amp; Recovery
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300">
          Terraform says how the payments-web container must look. Someone changes it by hand. A drift check compares
          code with reality, reports the gap, and an engineer decides how to put it right. Sometimes automation alone is
          not enough.
        </p>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-4">
          {[
            ['Managed resource', 'payments-web (nginx:1.27-alpine)'],
            ['Tooling', 'Terraform 1.17 · Docker · Bash · Python'],
            ['Provider', 'kreuzwerker/docker ~> 3.0'],
            ['Scenarios', '3 reproduced on a local lab'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-line bg-panel p-3">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
              <dd className="mt-1 text-slate-200">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[200px_1fr]">
        <aside className="min-w-0">
          <CaseNav items={sections} />
        </aside>

        <div className="min-w-0">
          <Section
            id="briefing"
            kicker="01 · Briefing"
            title="When reality quietly stops matching the plan"
            intro="Think of an approved building plan. If someone knocks down a wall without telling anyone, the plan is now wrong, and nobody notices until something fails. Infrastructure drifts the same way."
          >
            <div className="grid gap-4 md:grid-cols-2">
              {concepts.map((c) => (
                <InfoCard key={c.title} title={c.title}>
                  {mode === 'learning' ? c.learning : c.engineer}
                </InfoCard>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Problem statement</p>
              <p className="mt-2 text-slate-300">
                Manual changes made outside the IaC workflow silently move infrastructure away from its reviewed, secure
                baseline. This POC shows how to detect those changes by comparing Terraform's view with Docker's reality,
                and how to recover, including when recovery is not automatic.
              </p>
            </div>
          </Section>

          <Section id="relevance" kicker="02 · Security relevance" title="Why a settings change is a security problem">
            <div className="grid gap-4 md:grid-cols-3">
              <InfoCard title="Exposure">
                Rebinding from 127.0.0.1 to 0.0.0.0 makes a private service reachable from the network. main.tf calls this
                "opened to the internet".
              </InfoCard>
              <InfoCard title="Unsafe modes">
                DEBUG=true in production can reveal internal details. The code comment is explicit: "debug must never be on
                in prod".
              </InfoCard>
              <InfoCard title="Lost accountability">
                Changes outside review leave no merge request, no approval and no clear owner, and labels such as
                managed-by=terraform can be copied by anyone.
              </InfoCard>
            </div>
          </Section>

          <Section
            id="architecture"
            kicker="03 · Architecture"
            title="Provisioning and detection"
            intro="Left: how the approved container is created. Right: how a change is introduced, detected and handled. Click any component."
          >
            <FlowMap lanes={flowLanes} />
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line p-4 text-sm text-slate-400">
              <StatusBadge kind="pending">Configured, not evidenced</StatusBadge>
              GitLab CI can run the same check on a schedule via a runner on the laptop, fail the job on drift, and call
              open_issue.py. Scheduled runs and created issues have not been evidenced yet.
            </div>
          </Section>

          <Section id="terraform" kicker="04 · Terraform configuration" title="The approved baseline">
            <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
              <dl className="h-fit divide-y divide-line rounded-xl border border-line bg-panel">
                {desiredConfig.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="text-right font-mono text-xs text-slate-200">{v}</dd>
                  </div>
                ))}
              </dl>
              <details key={mode} open={mode === 'engineer'} className="min-w-0">
                <summary className="cursor-pointer select-none font-mono text-xs text-signal hover:underline">
                  Show main.tf
                </summary>
                <div className="mt-3">
                  <CodeBlock {...snippets.mainTf} />
                </div>
              </details>
            </div>
          </Section>

          <Section id="files" kicker="05 · Project files" title="config-drift-demo/">
            <ul className="divide-y divide-line rounded-xl border border-line bg-panel">
              {files.map((f) => (
                <li key={f.path} className="grid gap-1 px-4 py-3 sm:grid-cols-[260px_1fr] sm:gap-4">
                  <code className="font-mono text-xs text-signal">{f.path}</code>
                  <span className="text-sm text-slate-300">{f.role}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section
            id="algorithm"
            kicker="06 · Detection algorithm"
            title="How the drift check decides"
            intro="drift-check.sh collects the facts; drift_report.py interprets them."
          >
            <ol className="grid gap-3 md:grid-cols-2">
              {algorithm.map((a, i) => (
                <li key={a.title} className="rounded-xl border border-line bg-panel p-4">
                  <p className="font-mono text-xs text-signal">STEP {i + 1}</p>
                  <h3 className="mt-1 font-medium text-slate-100">{a.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{a.text}</p>
                </li>
              ))}
            </ol>
            <details key={mode} open={mode === 'engineer'} className="mt-6">
              <summary className="cursor-pointer select-none font-mono text-xs text-signal hover:underline">
                Show the real code
              </summary>
              <div className="mt-4 space-y-5">
                <div>
                  <p className="mb-2 text-sm text-slate-400">Collect plan, state and a full Docker inventory:</p>
                  <CodeBlock {...snippets.driftCheck} />
                </div>
                <div>
                  <p className="mb-2 text-sm text-slate-400">Which settings are HIGH risk, and which are ignored as noise:</p>
                  <CodeBlock {...snippets.riskLists} />
                </div>
                <div>
                  <p className="mb-2 text-sm text-slate-400">Keep only real drift and planned fixes:</p>
                  <CodeBlock {...snippets.driftFilter} />
                </div>
                <div>
                  <p className="mb-2 text-sm text-slate-400">
                    Flag containers that are not in Terraform state. This is what catches the Scenario 2 impostor:
                  </p>
                  <CodeBlock {...snippets.unmanaged} />
                </div>
                <div>
                  <p className="mb-2 text-sm text-slate-400">The three hand-change scenarios:</p>
                  <CodeBlock {...snippets.simulate} />
                </div>
                <div>
                  <p className="mb-2 text-sm text-slate-400">CI job: fails on exit code 2; opens an issue only if a token is set:</p>
                  <CodeBlock {...snippets.ciJob} />
                </div>
              </div>
            </details>
          </Section>

          <Section
            id="scenarios"
            kicker="07 · Scenario simulator"
            title="Replay the three real scenarios"
            intro="Pick a scenario and step through it: expected state, the change, what the detector reports, how serious it is, and how it was recovered."
          >
            <ScenarioSimulator />
          </Section>

          <Section
            id="scenario-2"
            kicker="08 · Scenario 2 deep dive"
            title="Why terraform apply was not enough"
            intro="Recovery failed on the first attempt. This is the most instructive part of the POC, so here is exactly what happened and why."
          >
            <Timeline tracks={conflictTrack} />

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <Callout tone="amber" title="Why Terraform doesn't just adopt the container">
                Terraform identifies resources by ID, not name. A container that merely shares the name could be anything,
                and here it was insecure (0.0.0.0, DEBUG=true). Silently adopting it would make the insecure configuration
                "managed". Adoption must be an explicit decision (terraform import), and here it would have been wrong.
              </Callout>
              <Callout title="Four different things">
                <ol className="list-decimal space-y-1 pl-4">
                  <li>Detecting a change: drift report says the resource is missing.</li>
                  <li>Refreshing state: Terraform drops the vanished ID.</li>
                  <li>Recreating a missing resource: apply plans a create.</li>
                  <li>Handling a name squatter: needs a human first.</li>
                </ol>
              </Callout>
            </div>

            <h3 className="mt-10 font-display text-lg font-semibold text-slate-100">State operations vs Docker operations</h3>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-panel font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3">Command</th>
                    <th scope="col" className="px-4 py-3">What it does</th>
                    <th scope="col" className="px-4 py-3">Used in recovery?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stateVsDocker.map((r) => (
                    <tr key={r.op}>
                      <td className="px-4 py-3 font-mono text-xs text-slate-200">{r.op}</td>
                      <td className="px-4 py-3 text-slate-400">{r.what}</td>
                      <td className="px-4 py-3">
                        {r.used ? (
                          <span className="inline-flex items-center gap-1 text-teal">
                            <Check size={14} aria-hidden="true" /> Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <X size={14} aria-hidden="true" /> No
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section
            id="unmanaged"
            kicker="09 · Unmanaged containers"
            title="31 unmanaged ≠ 31 incidents"
            intro="Every report listed 31 Docker containers that are not in this Terraform state. They belong to other development projects on the same machine."
          >
            <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {unmanagedStats.map((s) => (
                <div key={s.label} className="rounded-xl border border-line bg-panel p-4">
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block font-display text-3xl font-semibold text-slate-100">{s.n}</span>
                    <span className="mt-1 block text-sm text-slate-400">{s.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <InfoCard title="What this means">
                <List
                  tone="text-signal"
                  items={[
                    'Unmanaged does not automatically mean malicious.',
                    'They are not part of this POC and must be reviewed by ownership and context.',
                    'A real organisation needs an approved inventory and an ownership policy.',
                    'The inventory includes stopped containers, so flagged port bindings are configured, not necessarily live.',
                  ]}
                />
              </InfoCard>
              <Callout tone="alert" title="Hard rule">
                The POC never deletes, stops, adopts or modifies unrelated containers. Every destructive command targets
                only the demo container payments-web. Names, images, ports and identifiers of the unrelated containers are
                deliberately not published.
              </Callout>
            </div>
          </Section>

          <Section
            id="evidence"
            kicker="10 · Real report evidence"
            title="What the captured output proves"
            intro="Transcribed from the terminal on 4 November 2026. Prompts (user, host, local path) are replaced by $, IDs are shortened, unrelated container rows are withheld and long attribute lists are cut with ..."
          >
            <EvidenceBrowser />
            <div className="mt-8 rounded-xl border border-line bg-panel p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge kind="verified" />
                <h3 className="font-medium text-slate-100">Follow the container ID</h3>
              </div>
              <ol className="mt-3 space-y-1.5 font-mono text-xs text-slate-300">
                <li>3 Nov · Scenario 3, run 1: 9ad1… deleted → 856a… created (state serial 12 → 14)</li>
                <li>4 Nov · Scenario 1: 856a… updated in place (ID unchanged)</li>
                <li>4 Nov · Scenario 2: 856a… replaced by impostor d3ff… → removed → 5f1f… created</li>
                <li>4 Nov · Scenario 3, run 2: 5f1f… deleted → 41a9… created</li>
              </ol>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Same ID means Terraform changed the container in place. A new ID means it built a new one from main.tf.
              </p>
            </div>
          </Section>

          <Section id="lessons" kicker="11 · Lessons learned" title="What We Learned From Real Implementation Problems">
            <div className="space-y-4">
              {lessons.map((l) => (
                <article key={l.title} className="rounded-xl border border-line bg-panel p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-slate-100">{l.title}</h3>
                    <StatusBadge kind={l.evidence} />
                  </div>
                  {l.error && (
                    <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-lg bg-void p-3 font-mono text-[12px] text-alert">
                      {l.error}
                    </pre>
                  )}
                  <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                    <Field k="Symptom" v={l.symptom} />
                    <Field k="Root cause" v={l.cause} />
                    <Field k="Investigation" v={l.investigate} />
                    <Field k="Avoid" v={l.avoid} />
                    <Field k="Resolution" v={l.fix} />
                    <Field k="Lesson" v={l.lesson} />
                  </dl>
                </article>
              ))}
            </div>
          </Section>

          <Section
            id="recovery"
            kicker="12 · Recovery procedures"
            title="Revert or adopt"
            intro="Revert makes reality match the code. Adopt makes the code match reality, but only after review."
          >
            <div className="grid gap-4 md:grid-cols-2">
              {recoveryProcedures.map((r) => (
                <div key={r.title} className="min-w-0 rounded-xl border border-line bg-panel p-5">
                  <h3 className="font-medium text-slate-100">{r.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{r.when}</p>
                  <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-lg bg-void p-3 font-mono text-[12px] leading-6 text-teal">
                    {r.steps}
                  </pre>
                </div>
              ))}
            </div>
          </Section>

          <Section id="limitations" kicker="13 · Limitations" title="Honest boundaries of this POC">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard title="Known limitations">
                <List items={limitations} tone="text-amber" />
              </InfoCard>
              <InfoCard title="Potential future enhancements">
                <div className="mb-3">
                  <StatusBadge kind="future">Not implemented</StatusBadge>
                </div>
                <List items={futureEnhancements} tone="text-violet-300" />
              </InfoCard>
            </div>
          </Section>

          <Section
            id="reproduce"
            kicker="14 · Reproduce it"
            title="Run the lab yourself"
            intro="Windows 11 with Docker Desktop and Ubuntu on WSL2. Every command below runs in the Ubuntu terminal."
          >
            <Callout tone="alert" title="Isolated lab only">
              The simulation scripts modify and delete the payments-web container. Run them only on a machine you own, in a
              disposable demo environment, and never against production infrastructure.
            </Callout>
            <ol className="mt-8 space-y-5">
              {reproSteps.map((s, i) => (
                <li key={s.title} className="grid gap-3 sm:grid-cols-[2rem_1fr]">
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-line font-mono text-xs text-signal">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-medium text-slate-100">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{s.explain}</p>
                    {s.cmd && (
                      <div className="mt-3">
                        <CodeBlock lang="bash" file="Ubuntu (WSL)" code={s.cmd} />
                      </div>
                    )}
                    {s.warn && (
                      <p className="mt-2 flex gap-2 text-sm text-amber">
                        <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                        {s.warn}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <h3 className="mt-10 font-display text-lg font-semibold text-slate-100">Common errors</h3>
            <div className="mt-4 space-y-3">
              {commonErrors.map((e) => (
                <div key={e.error} className="rounded-xl border border-line bg-panel p-4">
                  <p className="break-words font-mono text-xs text-alert">{e.error}</p>
                  <p className="mt-2 text-sm text-slate-300">{e.fix}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="quiz" kicker="15 · Knowledge check" title="Six quick questions">
            <Quiz questions={quiz} />
          </Section>

          <Section id="source" kicker="16 · Source code" title="Repository availability">
            <div className="flex gap-4 rounded-xl border border-line bg-panel p-5">
              <Lock size={20} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-slate-300">
                The config-drift-demo repository is not linked from this site. The code shown here was copied verbatim from
                the project files and contains no secrets. State files, plans, inventories and full reports stay private
                because they contain host details and unrelated project information.
              </p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
