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

// Content only, no layout. Every statement here comes from the Phase 1 audit.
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
]