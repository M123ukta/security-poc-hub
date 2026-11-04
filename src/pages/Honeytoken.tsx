import { Link } from 'react-router'
import { ArrowLeft, Lock } from 'lucide-react'
import { useMode } from '../context/modeStore'
import StatusBadge from '../components/StatusBadge'
import CaseNav from '../components/CaseNav'
import CodeBlock from '../components/CodeBlock'
import FlowMap from '../components/FlowMap'
import Timeline from '../components/Timeline'
import Quiz from '../components/Quiz'
import ValidationLab from '../components/honeytoken/ValidationLab'
import { Callout, InfoCard, Section } from '../components/ui/Section'
import {
  codeExcerpts,
  commonErrors,
  concepts,
  evidenceItems,
  flowLanes,
  futureEnhancements,
  issues,
  limitations,
  quiz,
  reproSteps,
  sections,
  testCases,
  threatModel,
  timelineTracks,
} from '../data/honeytoken'

function List({ items, tone = 'text-slate-500' }: { items: string[]; tone?: string }) {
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

export default function Honeytoken() {
  const { mode } = useMode()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/cases" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-signal">
        <ArrowLeft size={14} aria-hidden="true" /> All case files
      </Link>

      {/* CASE HEADER */}
      <header className="mt-6 border-b border-line pb-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs tracking-widest text-slate-500">CASE 01</span>
          <StatusBadge kind="verified">Detection verified</StatusBadge>
          <StatusBadge kind="pending">Recovery pending</StatusBadge>
        </div>
        <h1 className="mt-3 font-display text-4xl font-semibold text-slate-100 sm:text-5xl">Honeytoken Detection</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-300">
          A decoy AWS key, HT-001, sits beside a demo payment service called DemoPay. The service never uses it. When
          someone does, an external service raises the alarm, and an investigator takes it from there.
        </p>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-4">
          {[
            ['Application', 'demo-payments-service (DemoPay)'],
            ['Stack', 'Python · Flask · Flask-WTF · SQLite'],
            ['Decoy', 'HT-001 · AWS API key Canarytoken'],
            ['Detection', 'Canarytokens email alert'],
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
          {/* BRIEFING */}
          <Section
            id="briefing"
            kicker="01 · Briefing"
            title="A key that should never be used"
            intro="Imagine hiding a fake house key under a doormat that nobody in the family ever uses. If that key ever turns in the lock, you know someone who shouldn't be there found it."
          >
            <div className="grid gap-4 md:grid-cols-2">
              {concepts.map((c) => (
                <InfoCard key={c.title} title={c.title}>
                  {mode === 'learning' ? c.learning : c.engineer}
                </InfoCard>
              ))}
              <Callout tone="amber" title="Detection, not prevention">
                A honeytoken does not stop anyone. It tells you that someone got further than they should have.
                Authentication, access control, secret management and input validation are still required.
              </Callout>
            </div>
            <div className="mt-6 rounded-xl border border-line p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Problem statement</p>
              <p className="mt-2 text-slate-300">
                Credentials leak through repositories, laptops and backups, and stolen keys are often used silently. This
                POC shows how a planted decoy credential turns that silent use into an alert with enough detail to
                investigate.
              </p>
            </div>
          </Section>

          {/* THREAT MODEL */}
          <Section id="threat-model" kicker="02 · Threat model" title="What we protect, from whom, and what we can see">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard title="Assets">
                <List items={threatModel.assets} />
              </InfoCard>
              <InfoCard title="Adversaries considered">
                <List items={threatModel.adversaries} />
              </InfoCard>
              <InfoCard title="What HT-001 detects">
                <List items={threatModel.detects} tone="text-teal" />
              </InfoCard>
              <InfoCard title="What it does not detect">
                <List items={threatModel.misses} tone="text-amber" />
              </InfoCard>
            </div>
          </Section>

          {/* ARCHITECTURE */}
          <Section
            id="architecture"
            kicker="03 · System map"
            title="Two paths that never cross"
            intro="The payment application and the honeytoken are deliberately separate. Click a component to see what it does."
          >
            <FlowMap lanes={flowLanes} />
          </Section>

          {/* TIMELINE */}
          <Section
            id="investigation"
            kicker="04 · Investigation mode"
            title="Follow the alert, step by step"
            intro="Choose a path and move through it with Next and Previous. Compare normal activity with someone using the decoy key."
          >
            <Timeline tracks={timelineTracks} label="Choose an activity" />
          </Section>

          {/* APP WORKFLOW */}
          <Section
            id="app-workflow"
            kicker="05 · Legitimate workflow"
            title="How DemoPay handles a payment"
            intro="Payment systems must reject anything that is not a sensible amount. Bad input here can mean wrong balances, negative payments or crashes. Try the real rules below."
          >
            <ValidationLab />
            <p className="mt-4 text-sm text-slate-500">
              Routes: <code className="text-slate-300">GET /</code> dashboard ·{' '}
              <code className="text-slate-300">POST /payments</code> create ·{' '}
              <code className="text-slate-300">GET /health</code> database check ·{' '}
              <code className="text-slate-300">GET /api/transactions</code> last 20 as JSON. The honeytoken plays no part
              in any of them.
            </p>
          </Section>

          {/* SECURE CONFIG */}
          <Section
            id="secure-config"
            kicker="06 · Secret key handling"
            title="Fail closed, never fall back"
            intro="Flask uses a secret key to sign session cookies and CSRF tokens. If that key is known, those signatures can be forged."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard title="Why hardcoded secrets are dangerous">
                Anyone who can read the code, including everyone with repository access and every leaked copy, knows the
                key. It cannot be rotated without a code change.
              </InfoCard>
              <InfoCard title="Why predictable fallbacks are dangerous">
                A line like <code className="text-slate-300">os.environ.get("KEY", "default")</code> means a missing
                variable goes unnoticed and the app runs with a key everyone can guess.{' '}
                <StatusBadge kind="conceptual">Illustrative pattern</StatusBadge>
              </InfoCard>
              <InfoCard title="How DemoPay does it now">
                The key comes only from <code className="text-slate-300">FLASK_SECRET_KEY</code>. If it is missing, the app
                raises <code className="text-slate-300">RuntimeError</code> and does not start.{' '}
                <StatusBadge kind="verified" />
              </InfoCard>
              <InfoCard title="Safe local setup">
                Generate a random key per terminal session with Python's <code className="text-slate-300">secrets</code>{' '}
                module (see Reproduce it). Never commit it; <code className="text-slate-300">.env</code> and{' '}
                <code className="text-slate-300">.env.*</code> are git-ignored.
              </InfoCard>
            </div>
            <div className="mt-6">
              <CodeBlock file="app.py" lang="python" startLine={25} code={codeExcerpts[0].code} />
            </div>
          </Section>

          {/* CODE */}
          <Section
            id="code"
            kicker="07 · Code walkthrough"
            title="The code that matters, explained"
            intro={
              mode === 'learning'
                ? 'Each card explains a piece of security-relevant code in plain words. Open "Show code" to see the real excerpt, or switch to Engineer mode to expand them all.'
                : 'Sanitized excerpts from the real files, with line numbers. No secrets are present in these files.'
            }
          >
            <div className="space-y-6">
              {codeExcerpts.map((c) => (
                <article key={c.id} className="rounded-xl border border-line bg-panel p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-slate-100">{c.title}</h3>
                    <span className="font-mono text-xs text-slate-500">{c.file}</span>
                  </div>
                  <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                    {[
                      ['What it does', c.what],
                      ['Why it is necessary', c.why],
                      ['Security problem addressed', c.security],
                      ['If implemented incorrectly', c.wrong],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
                        <dd className="mt-1 leading-relaxed text-slate-300">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <details key={mode} open={mode === 'engineer'} className="group mt-4">
                    <summary className="cursor-pointer select-none font-mono text-xs text-signal hover:underline">
                      Show code
                    </summary>
                    <div className="mt-3">
                      <CodeBlock file={c.file} lang={c.lang} startLine={c.startLine} code={c.code} />
                    </div>
                  </details>
                </article>
              ))}
            </div>
          </Section>

          {/* DETECTION */}
          <Section
            id="detection"
            kicker="08 · Detection evidence"
            title="The controlled trigger, captured"
            intro="From the test terminal, the Canarytokens console and the alert itself (4 November 2026, 13:32 UTC), together with the project's detection-evidence.md and incident report INC-001. Sensitive values are redacted."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-line bg-panel p-5 min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">Trigger</p>
                <pre tabIndex={0} className="mt-2 overflow-x-auto rounded-lg bg-void p-3 font-mono text-[12.5px] text-teal">
                  aws sts get-caller-identity --region us-east-1 --no-cli-pager
                </pre>
                <ul className="mt-4 space-y-2 text-sm">
                  {[
                    'AWS API request: successful',
                    'Identity information returned: yes',
                    'Canarytokens trigger count increased: yes',
                    'Email notification received: yes',
                  ].map((t) => (
                    <li key={t} className="flex items-center justify-between gap-2 text-slate-300">
                      {t} <StatusBadge kind="verified" />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-line bg-panel p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Alert fields available to the investigator
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {['Source IP', 'Date', 'Time', 'User Agent', 'Event Name', 'Canarytoken ID'].map((f) => (
                    <li key={f} className="rounded border border-line bg-void px-2 py-1.5 font-mono text-xs text-slate-300">
                      {f}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">
                  Event Name <code className="text-slate-300">GetCallerIdentity</code> and an AWS-client User Agent matched
                  the controlled test, so the event was classified as the planned experiment. Values are withheld here.
                </p>
              </div>
            </div>

            <h3 className="mt-10 font-display text-lg font-semibold text-slate-100">Evidence gallery</h3>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {evidenceItems.map((e) => (
                <figure key={e.title} className="flex min-w-0 flex-col rounded-xl border border-line bg-panel p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-slate-100">{e.title}</p>
                    <StatusBadge kind="verified">Real · redacted</StatusBadge>
                  </div>
                  <div className="mt-3">
                    {e.image && (
                      <a href={e.image.src} target="_blank" rel="noreferrer" className="block">
                        <img
                          src={e.image.src}
                          alt={e.image.alt}
                          loading="lazy"
                          className="max-h-96 w-full rounded-lg border border-line bg-white object-contain"
                        />
                      </a>
                    )}
                    {e.transcript && <CodeBlock file="Transcript" code={e.transcript} lang="text" />}
                  </div>
                  <figcaption className="mt-3 space-y-1.5 text-sm">
                    <p className="text-slate-400">
                      <span className="text-slate-500">Shows: </span>
                      {e.shows}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500">Proves: </span>
                      {e.proves}
                    </p>
                    <p className="text-slate-400">
                      <span className="text-slate-500">Learn: </span>
                      {e.learn}
                    </p>
                    <p className="text-slate-500">
                      <span>Redacted: </span>
                      {e.redacted}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>

          {/* TESTING */}
          <Section id="testing" kicker="09 · Testing & validation" title="Test cases and expected behaviour">
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="bg-panel font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-3">Input</th>
                    <th scope="col" className="px-4 py-3">Expected response</th>
                    <th scope="col" className="px-4 py-3">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {testCases.map((t) => (
                    <tr key={t.input}>
                      <td className="px-4 py-3 text-slate-200">{t.input}</td>
                      <td className="px-4 py-3 text-slate-400">{t.expected}</td>
                      <td className={`px-4 py-3 font-mono text-xs ${t.result === 'Accepted' ? 'text-teal' : 'text-amber'}`}>
                        {t.result}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-slate-500">
              Expected responses are derived from the source code. Honeytoken trigger results are listed under Detection
              evidence.
            </p>
          </Section>

          {/* TROUBLESHOOTING */}
          <Section
            id="troubleshooting"
            kicker="10 · Known issues & fixes"
            title="What went wrong, and what we learned"
          >
            <div className="space-y-4">
              {issues.map((i) => (
                <article key={i.title} className="rounded-xl border border-line bg-panel p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-slate-100">{i.title}</h3>
                    <StatusBadge kind={i.evidence} />
                  </div>
                  <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                    {[
                      ['Symptom', i.symptom],
                      ['Root cause', i.cause],
                      ['Resolution', i.fix],
                      ['Lesson', i.lesson],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
                        <dd className="mt-1 leading-relaxed text-slate-300">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </Section>

          {/* LIMITATIONS */}
          <Section id="limitations" kicker="11 · Limitations" title="Honest boundaries of this POC">
            <div className="grid gap-4 md:grid-cols-2">
              <InfoCard title="Current limitations">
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

          {/* REPRODUCE */}
          <Section
            id="reproduce"
            kicker="12 · Reproduce it"
            title="Run DemoPay on Windows"
            intro="Prerequisites: Windows 11, Python 3, Git, and access to the private repository. Optional for the honeytoken part: AWS CLI and your own Canarytoken. Use PowerShell for every command."
          >
            <ol className="space-y-5">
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
                        <CodeBlock lang={s.lang} code={s.cmd} file="PowerShell" />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <h3 className="mt-10 font-display text-lg font-semibold text-slate-100">Common errors</h3>
            <div className="mt-4 space-y-3">
              {commonErrors.map((e) => (
                <div key={e.error} className="rounded-xl border border-line bg-panel p-4">
                  <p className="font-mono text-xs text-alert">{e.error}</p>
                  <p className="mt-2 text-sm text-slate-300">{e.fix}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* QUIZ */}
          <Section id="quiz" kicker="13 · Knowledge check" title="Five quick questions">
            <Quiz questions={quiz} />
          </Section>

          {/* SOURCE */}
          <Section id="source" kicker="14 · Source code" title="Repository availability">
            <div className="flex gap-4 rounded-xl border border-line bg-panel p-5">
              <Lock size={20} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-slate-300">
                The implementation repository (demo-payments-service on GitLab) is <strong>private</strong> and is kept
                private. The excerpts on this page were selected and sanitized manually. Decoy credential values, secret
                keys, database contents, IP addresses and account identifiers are never published.
              </p>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
