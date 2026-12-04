import type { Evidence } from '../components/StatusBadge'

export interface PocSummary {
  code: string
  name: string
  route: string
  category: string
  tagline: string
  problem: string
  detection: string
  status: Evidence
  statusLabel: string
  statusNote: string
  stack: string[]
}

// Case summaries and evidence states. Educational scanner cases are explicitly labelled as simulations.
export const pocs: PocSummary[] = [
  {
    code: 'CASE 01',
    name: 'Honeytoken Detection',
    route: '/cases/honeytoken',
    category: 'Deception · Credential exposure',
    tagline: 'A decoy AWS key that nobody legitimate should ever use, so any use is a signal.',
    problem: 'Leaked or stolen credentials are often used silently, long before anyone notices.',
    detection:
      'HT-001, an AWS API key Canarytoken, is planted beside the DemoPay app (which never uses it). Canarytokens alerts by email when the key is used.',
    status: 'verified',
    statusLabel: 'Detection verified',
    statusNote: 'Trigger and alert captured. Containment and recovery stages still pending.',
    stack: ['Python', 'Flask', 'Flask-WTF', 'SQLite', 'Canarytokens'],
  },
  {
    code: 'CASE 02',
    name: 'Configuration Drift Detection & Recovery',
    route: '/cases/config-drift',
    category: 'Infrastructure security · IaC',
    tagline: 'When the running system no longer matches the approved code, find out, and put it back.',
    problem: 'Manual "temporary" changes silently move infrastructure away from its approved, secure configuration.',
    detection:
      'terraform plan refreshes real Docker state; a Docker inventory finds unmanaged containers; drift_report.py turns both into a report and exits with code 2 on drift.',
    status: 'verified',
    statusLabel: 'Demonstrated locally',
    statusNote: 'Three scenarios run on a local lab. GitLab CI job is configured; scheduled runs not yet evidenced.',
    stack: ['Terraform', 'Docker', 'Bash', 'Python', 'GitLab CI'],
  },
  {
    code: 'CASE 03',
    name: 'Static Application Security Testing',
    route: '/cases/sast',
    category: 'Application security · Secure SDLC',
    tagline: 'Find potentially unsafe code patterns while developers can still fix them.',
    problem: 'Security defects in source code can reach later testing or production if they are not identified during development.',
    detection: 'Semgrep evaluates source code against security rules and emits structured findings. This case file includes an educational code lab and an importer for genuine Semgrep JSON reports.',
    status: 'simulation',
    statusLabel: 'Interactive learning case',
    statusNote: 'Browser demonstration and JSON report importer are available. No live Semgrep scan is executed by GitHub Pages.',
    stack: ['Semgrep', 'SAST', 'Python', 'JSON', 'DevSecOps'],
  },
  {
    code: 'CASE 04',
    name: 'Container Image Vulnerability Scanning',
    route: '/cases/container-scanning',
    category: 'Container security · Supply chain',
    tagline: 'Inspect operating-system packages and application dependencies before an image is deployed.',
    problem: 'Container images can inherit known vulnerabilities from base images and third-party packages even when application code is secure.',
    detection: 'Trivy scans an authorized container image and reports supported vulnerabilities. This case file includes an educational image walkthrough and an importer for genuine Trivy JSON reports.',
    status: 'simulation',
    statusLabel: 'Interactive learning case',
    statusNote: 'Browser demonstration and JSON report importer are available. No live Docker or Trivy scan is executed by GitHub Pages.',
    stack: ['Trivy', 'Docker', 'CVE', 'JSON', 'DevSecOps'],
  },
]