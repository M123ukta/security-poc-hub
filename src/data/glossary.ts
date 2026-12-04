export type GlossaryCategory = 'Deception' | 'Application security' | 'Infrastructure' | 'Container security' | 'DevSecOps' | 'Operations'

export interface GlossaryTerm {
  term: string
  category: GlossaryCategory
  short: string
  example: string
  links: { label: string; to: string }[]
}

const HT = '/cases/honeytoken?section='
const CD = '/cases/config-drift?section='
const SAST = '/cases/sast?section='
const TRIVY = '/cases/container-scanning?section='

export const glossary: GlossaryTerm[] = [
  {
    term: 'Static Application Security Testing (SAST)',
    category: 'Application security',
    short: 'A testing method that analyzes source code or related artifacts without executing the application, looking for patterns that may indicate security defects.',
    example: 'The Semgrep case file demonstrates how a rule can flag SQL query construction for developer review.',
    links: [{ label: 'SAST briefing', to: SAST + 'briefing' }, { label: 'Interactive code lab', to: SAST + 'lab' }],
  },
  {
    term: 'Semgrep',
    category: 'Application security',
    short: 'A code analysis tool that applies rules to source code and can produce structured findings for review or CI/CD workflows.',
    example: 'The case file accepts a Semgrep JSON report generated locally from the existing demo-payments-service repository.',
    links: [{ label: 'Semgrep report lab', to: SAST + 'reports' }],
  },
  {
    term: 'SQL injection',
    category: 'Application security',
    short: 'A vulnerability that can occur when untrusted input is incorporated into SQL syntax instead of being handled as data.',
    example: 'The SAST code lab compares unsafe string concatenation with a parameterized query.',
    links: [{ label: 'Code comparison', to: SAST + 'lab' }],
  },
  {
    term: 'CWE (Common Weakness Enumeration)',
    category: 'Application security',
    short: 'A community-developed list of common software and hardware weakness types. CWE identifiers describe classes of weaknesses, not individual vulnerability disclosures.',
    example: 'A Semgrep finding may include CWE metadata such as CWE-89 for SQL injection.',
    links: [{ label: 'SAST report lab', to: SAST + 'reports' }],
  },
  {
    term: 'Container image',
    category: 'Container security',
    short: 'A packaged filesystem and metadata used as the template for creating containers. It can include application code, dependencies and operating-system packages.',
    example: 'The Trivy case explains why a payment-service image must be checked even when its own source code is secure.',
    links: [{ label: 'Image layers', to: TRIVY + 'layers' }],
  },
  {
    term: 'Trivy',
    category: 'Container security',
    short: 'An open-source security scanner that can inspect container images and other targets for supported vulnerabilities and configuration issues.',
    example: 'The case file accepts a Trivy JSON report generated locally for the existing demo-payments-service image.',
    links: [{ label: 'Trivy report lab', to: TRIVY + 'reports' }],
  },
  {
    term: 'CVE (Common Vulnerabilities and Exposures)',
    category: 'Container security',
    short: 'A publicly catalogued identifier for a disclosed cybersecurity vulnerability.',
    example: 'Trivy reports can include CVE identifiers associated with vulnerable packages in an image.',
    links: [{ label: 'Container scan report lab', to: TRIVY + 'reports' }],
  },
  {
    term: 'CVSS (Common Vulnerability Scoring System)',
    category: 'Container security',
    short: 'A framework for communicating the technical severity characteristics of vulnerabilities. A score does not alone determine risk in a particular environment.',
    example: 'A Trivy report may include CVSS information where the vulnerability source provides it.',
    links: [{ label: 'Container scan briefing', to: TRIVY + 'briefing' }],
  },
  {
    term: 'Base image',
    category: 'Container security',
    short: 'The starting image used to build another container image. Its operating-system packages and libraries are inherited by the resulting image unless changed.',
    example: 'Updating an outdated base image can remediate vulnerabilities inherited by demo-payments-service.',
    links: [{ label: 'Image layers', to: TRIVY + 'layers' }],
  },
  {
    term: 'DevSecOps',
    category: 'DevSecOps',
    short: 'An approach that integrates security practices into development and operations workflows rather than treating security as a final-stage review.',
    example: 'SAST can run during code review, while container image scanning can run before an image is released.',
    links: [{ label: 'SAST workflow', to: SAST + 'workflow' }, { label: 'Trivy workflow', to: TRIVY + 'workflow' }],
  },
  {
    term: 'Honeytoken',
    category: 'Deception',
    short: 'A fake but convincing secret, such as a key, password or record, that no legitimate user or system ever uses. Any use of it signals unauthorised activity.',
    example: 'HT-001 is a decoy AWS API key stored beside DemoPay. The app never reads it.',
    links: [
      { label: 'Honeytoken briefing', to: HT + 'briefing' },
      { label: 'System map', to: HT + 'architecture' },
    ],
  },
  {
    term: 'Canarytoken',
    category: 'Deception',
    short: 'A honeytoken generated and monitored by the free Canarytokens service, which alerts the owner when the token is triggered.',
    example: 'Using the HT-001 key with the AWS CLI produced an email alert from Canarytokens.',
    links: [{ label: 'Detection evidence', to: HT + 'detection' }],
  },
  {
    term: 'Deception technology',
    category: 'Deception',
    short: 'Security controls that plant traps such as decoy credentials, files or systems so attackers reveal themselves. It detects intrusions; it does not prevent them.',
    example: 'A honeytoken is the simplest form of deception technology.',
    links: [{ label: 'Detection, not prevention', to: HT + 'briefing' }],
  },
  {
    term: 'Unauthorised access',
    category: 'Deception',
    short: 'Using a system, credential or data without permission. Honeytokens make one kind visible: using a credential nobody was given.',
    example: 'Anyone calling AWS with HT-001 is, by definition, unauthorised.',
    links: [{ label: 'Threat model', to: HT + 'threat-model' }],
  },
  {
    term: 'Credential exposure',
    category: 'Deception',
    short: 'A secret ending up where it should not be: in a repository, a log, a backup or a stolen laptop.',
    example: 'The POC simulates exposure by placing a decoy key in a lab directory of a private repository.',
    links: [{ label: 'Investigation timeline', to: HT + 'investigation' }],
  },
  {
    term: 'Input validation',
    category: 'Application security',
    short: 'Checking that user input is well-formed and sensible before using it.',
    example: 'DemoPay rejects zero, negative, over-₹100,000 and three-decimal amounts.',
    links: [{ label: 'Try the payment simulator', to: HT + 'app-workflow' }],
  },
  {
    term: 'CSRF (cross-site request forgery)',
    category: 'Application security',
    short: 'An attack where another website tricks your browser into submitting a request to a site you are logged in to. Prevented with a secret per-session token in each form.',
    example: 'Flask-WTF adds a hidden csrf_token field to the DemoPay form and rejects POSTs without it.',
    links: [{ label: 'CSRF code excerpt', to: HT + 'code' }],
  },
  {
    term: 'Fail-closed',
    category: 'Application security',
    short: 'When something required is missing or broken, the system stops instead of continuing insecurely.',
    example: 'DemoPay refuses to start without FLASK_SECRET_KEY instead of using a default key.',
    links: [{ label: 'Secret key handling', to: HT + 'secure-config' }],
  },
  {
    term: 'Configuration drift',
    category: 'Infrastructure',
    short: 'The difference between how infrastructure is declared in code and how it is actually configured, caused by changes made outside the approved process.',
    example: 'Raising payments-web memory from 256 MB to 1 GB with docker update.',
    links: [
      { label: 'Config drift briefing', to: CD + 'briefing' },
      { label: 'Scenario simulator', to: CD + 'scenarios' },
    ],
  },
  {
    term: 'Infrastructure as Code (IaC)',
    category: 'Infrastructure',
    short: 'Describing infrastructure in version-controlled files that a tool applies, so changes can be reviewed and reproduced.',
    example: 'main.tf declares the payments-web container and its settings.',
    links: [{ label: 'Terraform configuration', to: CD + 'terraform' }],
  },
  {
    term: 'Terraform',
    category: 'Infrastructure',
    short: 'An IaC tool that compares configuration, state and real resources, then creates, updates or deletes resources to match the configuration.',
    example: 'terraform apply recreated the deleted container in Scenario 3.',
    links: [{ label: 'Architecture', to: CD + 'architecture' }],
  },
  {
    term: 'Terraform state',
    category: 'Infrastructure',
    short: 'Terraform’s record of which real objects it manages, identified by their IDs.',
    example: 'State tracked container 9ad1… before Scenario 3 and 856a… after recovery.',
    links: [
      { label: 'Recovery proof', to: CD + 'evidence' },
      { label: 'State vs Docker operations', to: CD + 'scenario-2' },
    ],
  },
  {
    term: 'Terraform plan',
    category: 'Infrastructure',
    short: 'A preview of what Terraform would change. It refreshes real state first, which is how drift is discovered.',
    example: 'Scenario 3 plan: "Plan: 1 to add, 0 to change, 0 to destroy."',
    links: [{ label: 'Detection algorithm', to: CD + 'algorithm' }],
  },
  {
    term: 'Docker container',
    category: 'Infrastructure',
    short: 'An isolated running instance of an image. Docker identifies it by a unique ID; its name is a unique alias.',
    example: 'payments-web runs nginx:1.27-alpine on 127.0.0.1:8081.',
    links: [{ label: 'Architecture', to: CD + 'architecture' }],
  },
  {
    term: 'Container ID vs name',
    category: 'Infrastructure',
    short: 'The ID is the container’s identity; the name can be reused once the original is gone. Terraform follows the ID.',
    example: 'Scenario 2’s replacement had the same name but a new ID, so Terraform did not recognise it.',
    links: [{ label: 'Scenario 2 deep dive', to: CD + 'scenario-2' }],
  },
  {
    term: 'Drift detection',
    category: 'Infrastructure',
    short: 'Automatically comparing declared configuration with reality and reporting the differences.',
    example: 'drift-check.sh plus drift_report.py produce drift-report.md and exit with code 2 on drift.',
    links: [{ label: 'Detection algorithm', to: CD + 'algorithm' }],
  },
  {
    term: 'Unmanaged resource',
    category: 'Infrastructure',
    short: 'A resource that exists but is not tracked by the IaC state being checked. It needs review; it is not automatically malicious.',
    example: '31 unrelated development containers appeared as unmanaged in every report.',
    links: [{ label: 'Unmanaged containers', to: CD + 'unmanaged' }],
  },
  {
    term: '0.0.0.0 vs 127.0.0.1',
    category: 'Infrastructure',
    short: '127.0.0.1 is reachable only from the same machine. Binding a port to 0.0.0.0 publishes it on every network interface.',
    example: 'Scenario 2 rebound payments-web from 127.0.0.1:8081 to 0.0.0.0:8082, flagged HIGH.',
    links: [{ label: 'Scenario simulator', to: CD + 'scenarios' }],
  },
  {
    term: 'DEBUG mode',
    category: 'Application security',
    short: 'A development setting that can expose internal details such as stack traces. It must be off in production.',
    example: 'main.tf sets DEBUG=false; Scenario 2 turned it to true.',
    links: [{ label: 'Security relevance', to: CD + 'relevance' }],
  },
  {
    term: 'Recovery (revert or adopt)',
    category: 'Operations',
    short: 'Revert makes reality match the code again; adopt updates the code to match an approved change.',
    example: 'terraform apply -auto-approve reverted Scenarios 1 and 3.',
    links: [{ label: 'Recovery procedures', to: CD + 'recovery' }],
  },
  {
    term: 'Resource reconciliation',
    category: 'Operations',
    short: 'Bringing state, configuration and real resources back into agreement. Sometimes automatic, sometimes requiring a human decision first.',
    example: 'Scenario 2 needed the impostor container removed before Terraform could reconcile.',
    links: [{ label: 'Scenario 2 deep dive', to: CD + 'scenario-2' }],
  },
  {
    term: 'Exit code',
    category: 'Operations',
    short: 'A number a program returns when it finishes. Automation uses it to decide success or failure.',
    example: 'drift-check.sh returns 0 for no drift, 2 for drift and 1 for error; CI fails the job on 2.',
    links: [{ label: 'Project files', to: CD + 'files' }],
  },
]
