import { useMemo, useState } from 'react'
import { AlertTriangle, ArrowRight, CheckCircle2, FileCode2, RefreshCw, ScanSearch, Upload } from 'lucide-react'
import CaseNav from '../components/CaseNav'
import CodeBlock from '../components/CodeBlock'
import Quiz from '../components/Quiz'
import StatusBadge from '../components/StatusBadge'
import { Callout, InfoCard, Section, SectionHeading } from '../components/ui/Section'

type Finding = {
  rule: string
  message: string
  severity: string
  file: string
  line: number
  cwe?: string
  source: 'sample' | 'report'
}

const navItems = [
  { id: 'briefing', label: 'Briefing' },
  { id: 'why-sast', label: 'Why SAST' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'lab', label: 'Interactive lab' },
  { id: 'reports', label: 'Import a report' },
  { id: 'workflow', label: 'Implementation' },
  { id: 'limits', label: 'Limitations' },
  { id: 'knowledge-check', label: 'Knowledge check' },
]

const sampleFindings: Finding[] = [
  {
    rule: 'python.lang.security.audit.formatted-sql-query',
    message: 'Possible SQL injection: untrusted input is concatenated into a SQL query.',
    severity: 'ERROR',
    file: 'application/routes/payments.py',
    line: 42,
    cwe: 'CWE-89',
    source: 'sample',
  },
  {
    rule: 'python.lang.security.audit.hardcoded-password',
    message: 'A password-like value appears to be hardcoded in source code.',
    severity: 'WARNING',
    file: 'application/settings.py',
    line: 18,
    cwe: 'CWE-798',
    source: 'sample',
  },
]

const vulnerableCode = `def get_payment(payment_id):
    query = "SELECT * FROM payments WHERE id = " + payment_id
    return db.execute(query)`

const saferCode = `def get_payment(payment_id):
    query = "SELECT * FROM payments WHERE id = ?"
    return db.execute(query, (payment_id,))`

function severityLabel(value: unknown) {
  const s = String(value ?? 'INFO').toUpperCase()
  if (s === 'CRITICAL') return 'Critical'
  if (['ERROR', 'HIGH'].includes(s)) return 'High'
  if (['WARNING', 'MEDIUM', 'MODERATE'].includes(s)) return 'Medium'
  if (['INFO', 'LOW'].includes(s)) return 'Low'
  return 'Info'
}

function parseSemgrepReport(value: unknown): Finding[] {
  if (!value || typeof value !== 'object' || !Array.isArray((value as { results?: unknown }).results)) {
    throw new Error('This does not look like a Semgrep JSON report. Expected a top-level "results" array.')
  }
  return ((value as { results: unknown[] }).results).map((raw, index) => {
    const item = raw as Record<string, unknown>
    const extra = (item.extra && typeof item.extra === 'object' ? item.extra : {}) as Record<string, unknown>
    const metadata = (extra.metadata && typeof extra.metadata === 'object' ? extra.metadata : {}) as Record<string, unknown>
    const cweValue = metadata.cwe
    return {
      rule: String(item.check_id ?? `finding-${index + 1}`),
      message: String(extra.message ?? 'No message supplied by the scanner.'),
      severity: String(extra.severity ?? 'INFO'),
      file: String(item.path ?? 'Unknown file'),
      line: Number((item.start as Record<string, unknown> | undefined)?.line ?? 0),
      cwe: Array.isArray(cweValue) ? cweValue.map(String).join(', ') : cweValue ? String(cweValue) : undefined,
      source: 'report' as const,
    }
  })
}

export default function Sast() {
  const [showFixed, setShowFixed] = useState(false)
  const [findings, setFindings] = useState<Finding[]>(sampleFindings)
  const [reportName, setReportName] = useState('Illustrative Semgrep example')
  const [reportError, setReportError] = useState('')
  const [showAll, setShowAll] = useState(false)

  const counts = useMemo(() => ({
    critical: findings.filter((f) => severityLabel(f.severity) === 'Critical').length,
    high: findings.filter((f) => severityLabel(f.severity) === 'High').length,
    medium: findings.filter((f) => severityLabel(f.severity) === 'Medium').length,
    low: findings.filter((f) => severityLabel(f.severity) === 'Low').length,
  }), [findings])

  async function importReport(file?: File) {
    if (!file) return
    setReportError('')
    try {
      const parsed = parseSemgrepReport(JSON.parse(await file.text()))
      setFindings(parsed)
      setReportName(file.name)
      setShowAll(true)
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Unable to read this report.')
    }
  }

  function resetSample() {
    setFindings(sampleFindings)
    setReportName('Illustrative Semgrep example')
    setReportError('')
    setShowAll(false)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="order-2 lg:order-1"><CaseNav items={navItems} /></aside>
        <div className="order-1 min-w-0 lg:order-2">
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs tracking-widest text-slate-500">CASE 03 · APPLICATION SECURITY</span>
            <StatusBadge kind="simulation">Interactive learning case</StatusBadge>
          </div>
          <SectionHeading level={1} kicker="Static application security testing · Semgrep" title="Find insecure code before it ships." intro="SAST examines source code for potentially unsafe patterns without running the application. The intended real scan target is the existing demo-payments-service repository; this website is only the case-study hub. The page uses a clearly labelled code example and can import a genuine Semgrep JSON report." />
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-mono text-slate-400">
            {['Semgrep', 'Python example', 'Secure SDLC', 'CI/CD'].map((tag) => <span key={tag} className="rounded border border-line px-2 py-1">{tag}</span>)}
          </div>

          <div className="mt-12 space-y-2">
            <Section id="briefing" kicker="01 · Briefing" title="What SAST does" intro="Static Application Security Testing (SAST) analyzes source code or compiled code to identify patterns that may indicate security defects." >
              <div className="grid gap-4 md:grid-cols-2">
                <InfoCard title="What it can find">Potential SQL injection, cross-site scripting patterns, unsafe command construction, hardcoded credentials, weak cryptographic choices and other rule-defined coding risks.</InfoCard>
                <InfoCard title="What it does not prove">A finding is not automatically exploitable. SAST can produce false positives and may miss flaws that depend on runtime configuration, business logic or external systems.</InfoCard>
              </div>
              <Callout title="The central idea">Find and fix risky code while it is being developed, rather than waiting until the application is deployed or attacked.</Callout>
            </Section>

            <Section id="why-sast" kicker="02 · Industry workflow" title="Why development teams use it" intro="SAST is commonly integrated into developer tooling and CI/CD so that security feedback arrives close to the code change." >
              <div className="grid gap-4 md:grid-cols-3">
                <InfoCard title="Earlier feedback">Developers can review a finding while the relevant code is still fresh and inexpensive to change.</InfoCard>
                <InfoCard title="Consistent checks">The same rules can be applied across repositories and pull requests instead of relying only on manual review.</InfoCard>
                <InfoCard title="Release guardrails">Teams can configure policies for which findings should warn, require review or fail a pipeline.</InfoCard>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">Examples of tools in this area include Semgrep, GitHub CodeQL, Checkmarx and OpenText Fortify. This demonstration uses Semgrep; it does not claim that any of those vendors has scanned this deployed website.</p>
            </Section>

            <Section id="architecture" kicker="03 · System map" title="From source code to an actionable finding" intro="A scanner evaluates source files against security rules. The report is then reviewed and triaged by a developer or security engineer." >
              <div className="grid gap-3 sm:grid-cols-5">
                {[
                  ['01', 'Repository', 'Payment service source'],
                  ['02', 'Semgrep', 'Rule-based analysis'],
                  ['03', 'JSON report', 'Rules, paths, lines'],
                  ['04', 'Triage', 'Validate severity'],
                  ['05', 'Remediation', 'Fix and rescan'],
                ].map(([n, title, body], i) => <div key={n} className="rounded-xl border border-line bg-panel p-4"><p className="font-mono text-xs text-signal">{n}</p><h3 className="mt-2 font-semibold text-slate-100">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-400">{body}</p>{i < 4 && <ArrowRight className="mt-3 hidden text-slate-600 sm:block" size={15} />}</div>)}
              </div>
              <div className="mt-4 rounded-xl border border-line bg-panel p-4 text-sm text-slate-300"><span className="font-mono text-xs text-signal">REPORT FIELDS · </span>Rule ID · Severity · Message · File path · Start line · CWE metadata (when supplied)</div>
            </Section>

            <Section id="lab" kicker="04 · Interactive lab" title="See how a risky query is flagged" intro="Switch between an unsafe query and a parameterized query. This is an educational code example, not a live scan of the deployed payment service." >
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-xl border border-line bg-panel px-4 py-3">
                <div className="flex items-center gap-2"><FileCode2 size={16} className="text-signal" /><span className="font-mono text-xs text-slate-300">payments.py · get_payment()</span></div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowFixed(false)} aria-pressed={!showFixed} className={`rounded-lg border px-3 py-1.5 text-xs ${!showFixed ? 'border-alert/50 bg-alert/10 text-alert' : 'border-line text-slate-400'}`}>Vulnerable pattern</button>
                  <button type="button" onClick={() => setShowFixed(true)} aria-pressed={showFixed} className={`rounded-lg border px-3 py-1.5 text-xs ${showFixed ? 'border-teal/50 bg-teal/10 text-teal' : 'border-line text-slate-400'}`}>Safer pattern</button>
                </div>
              </div>
              <CodeBlock file="payments.py" lang="python" startLine={40} code={showFixed ? saferCode : vulnerableCode} />
              <div className={`rounded-b-xl border border-t-0 border-line p-4 text-sm ${showFixed ? 'bg-teal/5 text-teal' : 'bg-alert/5 text-slate-300'}`}>
                {showFixed ? <><CheckCircle2 className="mr-2 inline" size={16} />The value is passed separately from the SQL statement. The database driver can treat it as data rather than SQL syntax. Use the parameter placeholder required by your database driver.</> : <><AlertTriangle className="mr-2 inline text-alert" size={16} />Concatenating an untrusted value into SQL can allow input to change the query's meaning. A SAST rule may flag this pattern for review.</>}
              </div>
              <Callout tone="amber" title="Important implementation note">The placeholder syntax shown here is illustrative. The exact parameter marker and API depend on the database driver. Always validate the fix with the actual application and tests.</Callout>
            </Section>

            <Section id="reports" kicker="05 · Scanner report lab" title="Inspect a Semgrep JSON report" intro="The initial results below are illustrative training data. You can replace them by importing a JSON report produced by a real Semgrep scan." >
              <div className="rounded-xl border border-line bg-panel p-5">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium text-slate-100">Current report</p><p className="mt-1 break-all font-mono text-xs text-slate-500">{reportName}</p></div><StatusBadge kind={reportName.startsWith('Illustrative') ? 'simulation' : 'reported'}>{reportName.startsWith('Illustrative') ? 'Sample data' : 'Imported report'}</StatusBadge></div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {([['Critical', counts.critical], ['High', counts.high], ['Medium', counts.medium], ['Low', counts.low]] as const).map(([label, value]) => <div key={label} className="rounded-lg border border-line bg-void p-3"><p className="font-mono text-[10px] uppercase text-slate-500">{label}</p><p className="mt-1 font-display text-2xl text-slate-100">{value}</p></div>)}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-signal/10 px-3 py-2 text-sm text-signal hover:bg-signal/20"><Upload size={15} /> Import Semgrep JSON<input className="sr-only" type="file" accept=".json,application/json" onChange={(e) => void importReport(e.target.files?.[0])} /></label>
                  <button type="button" onClick={resetSample} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-slate-300 hover:text-slate-100"><RefreshCw size={14} /> Reset sample</button>
                </div>
                {reportError && <p role="alert" className="mt-3 text-sm text-alert">{reportError}</p>}
                <p className="mt-3 text-xs leading-relaxed text-slate-500">Generate a report with <code>semgrep scan --config auto --json --output semgrep.json .</code> from the repository root. Review the report before sharing it; paths and code snippets may reveal internal details.</p>
                <div className="mt-5 space-y-3">
                  {(showAll ? findings : findings.slice(0, 5)).map((f, i) => <article key={`${f.rule}-${f.file}-${f.line}-${i}`} className="rounded-lg border border-line bg-void p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="break-all font-mono text-xs text-signal">{f.rule}</span><StatusBadge kind={severityLabel(f.severity) === 'Critical' || severityLabel(f.severity) === 'High' ? 'pending' : 'conceptual'}>{severityLabel(f.severity)}</StatusBadge></div><p className="mt-2 text-sm text-slate-300">{f.message}</p><p className="mt-2 break-all font-mono text-xs text-slate-500">{f.file}{f.line ? `:${f.line}` : ''}{f.cwe ? ` · ${f.cwe}` : ''}</p></article>)}
                  {findings.length === 0 && <p className="rounded-lg border border-line p-4 text-sm text-slate-400">No findings were present in this report. This does not prove the code is vulnerability-free; it means this scan returned no results under its selected rules.</p>}
                </div>
              </div>
            </Section>

            <Section id="workflow" kicker="06 · Reproduction workflow" title="Run Semgrep against your own repository" intro="These commands are for a local authorized copy of the repository. The GitHub Pages website itself does not execute them." >
              <ol className="space-y-3">
                {[
                  ['Install or run Semgrep', 'Follow the official Semgrep installation instructions for your operating system, then verify the CLI is available.'],
                  ['Scan the repository', 'From the root of the existing demo-payments-service repository, run: semgrep scan --config auto --json --output semgrep.json .'],
                  ['Review the findings', 'Check each rule, source location and severity. Confirm whether the finding is reachable and relevant to the application.'],
                  ['Fix and test', 'Apply the correct remediation, run unit/integration tests, then repeat the scan.'],
                  ['Import the report', 'Use the JSON importer above to inspect the actual report in this browser page.'],
                ].map(([title, body], i) => <li key={title} className="flex gap-4 rounded-xl border border-line bg-panel p-4"><span className="font-mono text-xs text-signal">0{i + 1}</span><div><h3 className="font-medium text-slate-100">{title}</h3><p className="mt-1 text-sm text-slate-400">{body}</p></div></li>)}
              </ol>
              <div className="mt-4 rounded-xl border border-line bg-void p-4"><p className="font-mono text-xs text-slate-500">EXAMPLE COMMAND</p><pre className="mt-2 overflow-x-auto text-xs leading-6 text-teal">semgrep scan --config auto --json --output semgrep.json .</pre></div>
            </Section>

            <Section id="limits" kicker="07 · Boundaries" title="What this POC can and cannot claim" >
              <div className="grid gap-4 md:grid-cols-2">
                <InfoCard title="Can demonstrate">How SAST works, how a risky code pattern is reviewed, how Semgrep JSON is structured, and how imported findings can be presented for triage.</InfoCard>
                <InfoCard title="Does not demonstrate yet">A live Semgrep execution from GitHub Pages, a complete scan of the private payment-service repository, a CI/CD quality gate, or proof that all vulnerabilities have been found.</InfoCard>
              </div>
              <p className="mt-4 text-sm text-slate-400">SAST results depend on the rules, language support, scan scope and code context. Findings require human validation. A clean scan is not a security certification.</p>
              <p className="mt-3 text-sm">Technical reference: <a className="text-signal underline" href="https://semgrep.dev/docs/" target="_blank" rel="noreferrer">Semgrep documentation</a> · <a className="text-signal underline" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noreferrer">OWASP DevSecOps guidance</a></p>
            </Section>

            <Section id="knowledge-check" kicker="08 · Knowledge check" title="Check what you learned" >
              <Quiz questions={[
                { q: 'Does SAST need to execute the application to inspect source-code patterns?', options: ['Yes, always', 'No, it analyzes code without running the application', 'Only in production'], answer: 1, explain: 'SAST is static analysis. It examines code or related artifacts without executing the application.' },
                { q: 'A SAST finding automatically proves a vulnerability is exploitable. True or false?', options: ['True', 'False'], answer: 1, explain: 'Findings are signals that need triage. Context, reachability and runtime behavior matter.' },
                { q: 'Where should teams commonly integrate SAST?', options: ['Only after an incident', 'During development and CI/CD', 'Only on production servers'], answer: 1, explain: 'Earlier feedback helps developers fix issues close to the code change.' },
              ]} />
            </Section>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6 text-xs text-slate-500"><ScanSearch size={15} /> Case 03 · Semgrep SAST · Educational demonstration with optional report import</div>
        </div>
      </div>
    </div>
  )
}
