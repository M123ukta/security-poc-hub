import { useMemo, useState } from 'react'
import { ArrowRight, Box, RefreshCw, ShieldCheck, Upload } from 'lucide-react'
import CaseNav from '../components/CaseNav'
import Quiz from '../components/Quiz'
import StatusBadge from '../components/StatusBadge'
import { Callout, InfoCard, Section, SectionHeading } from '../components/ui/Section'

type Finding = {
  id: string
  packageName: string
  installed: string
  fixed?: string
  severity: string
  title: string
  target: string
}

const navItems = [
  { id: 'briefing', label: 'Briefing' },
  { id: 'why-scan', label: 'Why scan images' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'layers', label: 'Image layers' },
  { id: 'reports', label: 'Scan report lab' },
  { id: 'workflow', label: 'Implementation' },
  { id: 'limits', label: 'Limitations' },
  { id: 'knowledge-check', label: 'Knowledge check' },
]

const sampleFindings: Finding[] = [
  { id: 'CVE-20XX-0001', packageName: 'libssl3', installed: '3.0.0-demo', fixed: '3.0.1-demo', severity: 'CRITICAL', title: 'Illustrative vulnerable system package', target: 'debian:bookworm' },
  { id: 'CVE-20XX-0002', packageName: 'urllib3', installed: '1.25.0-demo', fixed: '1.26.5-demo', severity: 'HIGH', title: 'Illustrative vulnerable Python dependency', target: 'Python packages' },
  { id: 'CVE-20XX-0003', packageName: 'zlib1g', installed: '1.2.11-demo', severity: 'MEDIUM', title: 'Illustrative package finding with no fixed version in this sample', target: 'debian:bookworm' },
]

function parseTrivyReport(value: unknown): Finding[] {
  if (!value || typeof value !== 'object' || !Array.isArray((value as { Results?: unknown }).Results)) {
    throw new Error('This does not look like a Trivy JSON report. Expected a top-level "Results" array.')
  }
  const output: Finding[] = []
  for (const rawResult of (value as { Results: unknown[] }).Results) {
    if (!rawResult || typeof rawResult !== 'object') continue
    const result = rawResult as Record<string, unknown>
    const target = String(result.Target ?? result.Type ?? 'Unknown target')
    if (!Array.isArray(result.Vulnerabilities)) continue
    for (const rawFinding of result.Vulnerabilities) {
      if (!rawFinding || typeof rawFinding !== 'object') continue
      const item = rawFinding as Record<string, unknown>
      output.push({
        id: String(item.VulnerabilityID ?? 'Unknown ID'),
        packageName: String(item.PkgName ?? 'Unknown package'),
        installed: String(item.InstalledVersion ?? 'Unknown'),
        fixed: item.FixedVersion ? String(item.FixedVersion) : undefined,
        severity: String(item.Severity ?? 'UNKNOWN'),
        title: String(item.Title ?? item.Description ?? 'No description supplied.'),
        target,
      })
    }
  }
  return output
}

function severityLabel(value: string) {
  const s = value.toUpperCase()
  if (s === 'CRITICAL') return 'Critical'
  if (s === 'HIGH') return 'High'
  if (s === 'MEDIUM') return 'Medium'
  if (s === 'LOW') return 'Low'
  return 'Unknown'
}

export default function ContainerScanning() {
  const [findings, setFindings] = useState<Finding[]>(sampleFindings)
  const [reportName, setReportName] = useState('Illustrative Trivy example')
  const [reportError, setReportError] = useState('')
  const [filter, setFilter] = useState('All')
  const [showLayers, setShowLayers] = useState([true, true, true])

  const counts = useMemo(() => ({
    critical: findings.filter((f) => severityLabel(f.severity) === 'Critical').length,
    high: findings.filter((f) => severityLabel(f.severity) === 'High').length,
    medium: findings.filter((f) => severityLabel(f.severity) === 'Medium').length,
    low: findings.filter((f) => severityLabel(f.severity) === 'Low').length,
  }), [findings])
  const visibleFindings = filter === 'All' ? findings : findings.filter((f) => severityLabel(f.severity) === filter)

  async function importReport(file?: File) {
    if (!file) return
    setReportError('')
    try {
      const parsed = parseTrivyReport(JSON.parse(await file.text()))
      setFindings(parsed)
      setReportName(file.name)
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Unable to read this report.')
    }
  }

  function resetSample() {
    setFindings(sampleFindings)
    setReportName('Illustrative Trivy example')
    setReportError('')
    setFilter('All')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="order-2 lg:order-1"><CaseNav items={navItems} /></aside>
        <div className="order-1 min-w-0 lg:order-2">
          <div className="mb-8 flex flex-wrap items-center gap-2"><span className="font-mono text-xs tracking-widest text-slate-500">CASE 04 · CONTAINER SECURITY</span><StatusBadge kind="simulation">Interactive learning case</StatusBadge></div>
          <SectionHeading level={1} kicker="Container image vulnerability scanning · Trivy" title="Inspect the image before it reaches production." intro="Container scanning checks the packages and dependencies inside an image for known vulnerabilities and other supported security issues. The intended real scan target is the existing demo-payments-service Docker image; this website is only the case-study hub. The page explains the workflow and accepts a genuine Trivy JSON report for local inspection." />
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-mono text-slate-400">{['Trivy', 'Docker', 'CVE', 'Software supply chain'].map((tag) => <span key={tag} className="rounded border border-line px-2 py-1">{tag}</span>)}</div>

          <div className="mt-12 space-y-2">
            <Section id="briefing" kicker="01 · Briefing" title="What container image scanning does" intro="A container image packages an application with operating-system packages, language dependencies and other files required to run it. Scanning checks supported components against vulnerability information." >
              <div className="grid gap-4 md:grid-cols-2"><InfoCard title="What it can identify">Known CVEs in supported OS packages and application dependencies, and additional misconfigurations or secrets when the relevant Trivy scanners are enabled.</InfoCard><InfoCard title="Why the image matters">An application can have secure source code and still inherit risk from an outdated base image or vulnerable third-party package.</InfoCard></div>
              <Callout title="The central idea">Treat the container image as a release artifact that needs security checks, not as a trusted box just because the application starts successfully.</Callout>
            </Section>

            <Section id="why-scan" kicker="02 · Industry workflow" title="Why teams scan container images" >
              <div className="grid gap-4 md:grid-cols-3"><InfoCard title="Find inherited risk">Base images and dependencies can introduce vulnerabilities unrelated to the code your team just wrote.</InfoCard><InfoCard title="Prioritize remediation">CVE identifiers, severity, package versions and fixed-version information help teams decide what to update.</InfoCard><InfoCard title="Gate releases">A CI/CD policy can fail or warn on selected severities, subject to risk acceptance and exception handling.</InfoCard></div>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">Tools in this space include Trivy, Grype, Docker Scout and Snyk Container. This case file demonstrates Trivy report handling and does not claim that the deployed site has scanned its own hosting image.</p>
            </Section>

            <Section id="architecture" kicker="03 · System map" title="From Docker image to remediation" intro="The scanner inspects an image and produces machine-readable results that can be triaged by a development or security team." >
              <div className="grid gap-3 sm:grid-cols-5">{[
                ['01', 'Dockerfile', 'Base image + layers'], ['02', 'Image build', 'Tagged artifact'], ['03', 'Trivy', 'Package inventory'], ['04', 'CVE matching', 'Known vulnerability data'], ['05', 'Remediate', 'Update and rescan'],
              ].map(([n, title, body], i) => <div key={n} className="rounded-xl border border-line bg-panel p-4"><p className="font-mono text-xs text-signal">{n}</p><h3 className="mt-2 font-semibold text-slate-100">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-400">{body}</p>{i < 4 && <ArrowRight className="mt-3 hidden text-slate-600 sm:block" size={15} />}</div>)}</div>
              <p className="mt-4 text-xs text-slate-500">A CVE is a publicly catalogued identifier for a disclosed vulnerability. Severity and CVSS are useful prioritization inputs, not a complete measure of exploitability in your specific environment.</p>
            </Section>

            <Section id="layers" kicker="04 · Explore an image" title="A container image is made of components" intro="Toggle the layers to understand what a scanner inventories. This is a conceptual diagram, not a dump of your actual Docker image." >
              <div className="space-y-3">{[
                ['Application layer', 'Payment service code and application files', 'The scanner can inspect supported language dependency manifests and lockfiles.'],
                ['Dependency layer', 'Python packages and third-party libraries', 'Outdated libraries may contain known vulnerabilities even when your own code is correct.'],
                ['Base operating system', 'Distribution packages and system libraries', 'Base-image packages such as OpenSSL, libc or zlib can contribute CVEs.'],
              ].map(([title, subtitle, detail], i) => <div key={title} className="overflow-hidden rounded-xl border border-line bg-panel"><button type="button" aria-expanded={showLayers[i]} onClick={() => setShowLayers((old) => old.map((v, index) => index === i ? !v : v))} className="flex w-full items-center justify-between gap-3 p-4 text-left"><div className="flex items-center gap-3"><Box className="text-signal" size={18} /><div><p className="font-medium text-slate-100">{title}</p><p className="mt-1 text-xs text-slate-400">{subtitle}</p></div></div><span className="font-mono text-xs text-signal">{showLayers[i] ? 'HIDE' : 'EXPLORE'}</span></button>{showLayers[i] && <p className="border-t border-line px-4 py-3 text-sm text-slate-400">{detail}</p>}</div>)}</div>
            </Section>

            <Section id="reports" kicker="05 · Scanner report lab" title="Inspect a Trivy JSON report" intro="The default findings are illustrative and use placeholder CVE identifiers and package versions. Import a real Trivy JSON report to replace them." >
              <div className="rounded-xl border border-line bg-panel p-5">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium text-slate-100">Current report</p><p className="mt-1 break-all font-mono text-xs text-slate-500">{reportName}</p></div><StatusBadge kind={reportName.startsWith('Illustrative') ? 'simulation' : 'reported'}>{reportName.startsWith('Illustrative') ? 'Sample data' : 'Imported report'}</StatusBadge></div>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{([['Critical', counts.critical], ['High', counts.high], ['Medium', counts.medium], ['Low', counts.low]] as const).map(([label, value]) => <div key={label} className="rounded-lg border border-line bg-void p-3"><p className="font-mono text-[10px] uppercase text-slate-500">{label}</p><p className="mt-1 font-display text-2xl text-slate-100">{value}</p></div>)}</div>
                <div className="mt-4 flex flex-wrap gap-2"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-signal/10 px-3 py-2 text-sm text-signal hover:bg-signal/20"><Upload size={15} /> Import Trivy JSON<input className="sr-only" type="file" accept=".json,application/json" onChange={(e) => void importReport(e.target.files?.[0])} /></label><button type="button" onClick={resetSample} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm text-slate-300 hover:text-slate-100"><RefreshCw size={14} /> Reset sample</button></div>
                {reportError && <p role="alert" className="mt-3 text-sm text-alert">{reportError}</p>}
                <p className="mt-3 text-xs leading-relaxed text-slate-500">Generate a report with <code>trivy image --format json --output trivy-report.json demo-payments-service:TAG</code> from a trusted local terminal. Inspect it before sharing; reports may contain internal image names and paths.</p>
                <div className="mt-5 flex flex-wrap items-center gap-2"><label className="font-mono text-[10px] uppercase tracking-wider text-slate-500" htmlFor="severity-filter">Filter findings</label><select id="severity-filter" value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-line bg-void px-3 py-2 text-xs text-slate-200"><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option><option>Unknown</option></select></div>
                <div className="mt-4 space-y-3">{visibleFindings.map((f, i) => <article key={`${f.id}-${f.packageName}-${i}`} className="rounded-lg border border-line bg-void p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-xs text-signal">{f.id}</span><StatusBadge kind={severityLabel(f.severity) === 'Critical' || severityLabel(f.severity) === 'High' ? 'pending' : 'conceptual'}>{severityLabel(f.severity)}</StatusBadge></div><h3 className="mt-2 font-medium text-slate-100">{f.packageName} <span className="font-mono text-xs text-slate-500">{f.installed}</span></h3><p className="mt-1 text-sm text-slate-400">{f.title}</p><p className="mt-2 break-all font-mono text-xs text-slate-500">Target: {f.target} · Fixed version: {f.fixed ?? 'Not supplied'}</p></article>)}{visibleFindings.length === 0 && <p className="rounded-lg border border-line p-4 text-sm text-slate-400">No findings match this filter. This is not proof that the image is free of vulnerabilities.</p>}</div>
              </div>
            </Section>

            <Section id="workflow" kicker="06 · Reproduction workflow" title="Run Trivy against your own image" intro="Run these commands on a machine where you are authorized to inspect the existing demo-payments-service image. Do not build a separate payment application. The static GitHub Pages site cannot execute Docker or Trivy commands." >
              <ol className="space-y-3">{[
                ['Build the application image', 'From the application repository, build the image using its existing Dockerfile and assign a clear tag.'],
                ['Scan the image', 'Run Trivy against the exact image tag or digest that you intend to deploy.'],
                ['Export JSON', 'Save the scanner output as JSON so the report can be reviewed, archived or imported above.'],
                ['Prioritize and remediate', 'Review package, installed version, fixed version and severity. Update the base image or dependency where appropriate.'],
                ['Rebuild and rescan', 'Scan the rebuilt artifact. Compare reports and document accepted risks or findings without a fix.'],
              ].map(([title, body], i) => <li key={title} className="flex gap-4 rounded-xl border border-line bg-panel p-4"><span className="font-mono text-xs text-signal">0{i + 1}</span><div><h3 className="font-medium text-slate-100">{title}</h3><p className="mt-1 text-sm text-slate-400">{body}</p></div></li>)}</ol>
              <div className="mt-4 rounded-xl border border-line bg-void p-4"><p className="font-mono text-xs text-slate-500">EXAMPLE COMMANDS</p><pre className="mt-2 overflow-x-auto text-xs leading-6 text-teal">trivy image --format json --output trivy-report.json demo-payments-service:TAG</pre><p className="mt-2 text-xs text-slate-500">Replace TAG with the actual tag of your existing demo-payments-service image. Trivy may need network access to update its vulnerability database.</p></div>
            </Section>

            <Section id="limits" kicker="07 · Boundaries" title="What this POC can and cannot claim" >
              <div className="grid gap-4 md:grid-cols-2"><InfoCard title="Can demonstrate">How image scanning works, how package findings are structured, how severity and fixed-version data are reviewed, and how a real Trivy JSON report can be imported into the browser.</InfoCard><InfoCard title="Does not demonstrate yet">A live Trivy execution from GitHub Pages, a scan of a production image, an enforced deployment gate, or proof that an image is completely secure.</InfoCard></div>
              <p className="mt-4 text-sm text-slate-400">A scanner only reports issues it can identify with its enabled scanners, supported package ecosystems and available vulnerability data. Results can change as databases are updated. A clean scan is not a guarantee of security.</p>
              <p className="mt-3 text-sm"><a className="text-signal underline" href="https://trivy.dev/latest/docs/" target="_blank" rel="noreferrer">Trivy documentation</a> · <a className="text-signal underline" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noreferrer">OWASP DevSecOps guidance</a></p>
            </Section>

            <Section id="knowledge-check" kicker="08 · Knowledge check" title="Check what you learned" >
              <Quiz questions={[
                { q: 'Why scan a container image if the application source code is secure?', options: ['Images contain no dependencies', 'The image may include vulnerable OS packages or third-party libraries', 'Docker automatically patches all packages'], answer: 1, explain: 'The image includes more than your application source code. Base images and dependencies can contain known vulnerabilities.' },
                { q: 'What does a CVE identifier represent?', options: ['A public identifier for a disclosed vulnerability', 'A Docker image tag', 'A guarantee of exploitability'], answer: 0, explain: 'CVE identifiers provide a common reference for publicly disclosed vulnerabilities.' },
                { q: 'Does a clean Trivy scan guarantee an image is secure?', options: ['Yes', 'No'], answer: 1, explain: 'Scanning has limits: coverage, enabled scanners, vulnerability data and context all matter.' },
              ]} />
            </Section>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-6 text-xs text-slate-500"><ShieldCheck size={15} /> Case 04 · Trivy container scanning · Educational demonstration with optional report import</div>
        </div>
      </div>
    </div>
  )
}
