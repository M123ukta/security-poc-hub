import type { Evidence } from './StatusBadge'

export const evidenceMeaning: Record<Evidence, string> = {
  verified: 'Backed by source code or captured output from the real implementation.',
  reported: 'Performed and described by the author; sanitized evidence not yet published.',
  simulation: 'Runs only in your browser. No real system is touched.',
  conceptual: 'Explains an idea; not a feature of the POC.',
  pending: 'Planned step of the POC that has not been completed yet.',
  future: 'A possible enhancement. Not implemented.',
}
