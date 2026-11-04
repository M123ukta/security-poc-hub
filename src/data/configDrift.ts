// Content for Case 02. Facts come from the Phase 1 audit of config-drift-demo
// (main.tf, scripts/*, .gitlab-ci.yml, README, state files, plan and drift report)
// and from the author's reported observations, labelled "reported".
// Names, images, ports and IDs of unrelated containers are never published.
import type { Evidence } from '../components/StatusBadge'
import type { FlowLane } from '../components/FlowMap'
import type { TimelineTrack } from '../components/Timeline'
import type { QuizQuestion } from '../components/Quiz'
import type { NavItem } from '../components/CaseNav'

export const sections: NavItem[] = [
  { id: 'briefing', label: 'Briefing' },
  { id: 'relevance', label: 'Security relevance' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'terraform', label: 'Terraform config' },
  { id: 'files', label: 'Project files' },
  { id: 'algorithm', label: 'Detection algorithm' },
  { id: 'scenarios', label: 'Scenario simulator' },
  { id: 'scenario-2', label: 'Scenario 2 deep dive' },
  { id: 'unmanaged', label: 'Unmanaged containers' },
  { id: 'evidence', label: 'Real report evidence' },
  { id: 'lessons', label: 'Lessons learned' },
  { id: 'recovery', label: 'Recovery procedures' },
  { id: 'limitations', label: 'Limitations' },
  { id: 'reproduce', label: 'Reproduce it' },
  { id: 'quiz', label: 'Knowledge check' },
  { id: 'source', label: 'Source code' },
]

export const concepts: { title: string; learning: string; engineer: string }[] = [
  {
    title: 'What is configuration drift?',
    learning:
      'An organisation approves a server with a specific memory limit, restart policy, network binding and settings. Someone changes it by hand "just for now" and never updates the plan. The running server no longer matches what was approved. That gap is drift.',
    engineer:
      'Drift is any divergence between the declared desired state (code) and the observed actual state of a resource, caused by changes made outside the IaC workflow: CLI, console or scripts.',
  },
  {
    title: 'What is Infrastructure as Code?',
    learning:
      'Instead of setting servers up by clicking around, you write down exactly how they should look in a file. That file can be reviewed, versioned and re-used, like a blueprint.',
    engineer:
      'IaC declares infrastructure in version-controlled files. Changes go through review (merge requests) and are applied by a tool, giving an auditable, reproducible baseline.',
  },
  {
    title: 'What is Terraform?',
    learning:
      'Terraform is a tool that reads the blueprint and makes reality match it: creating, changing or removing things as needed.',
    engineer:
      'Terraform compares configuration (.tf) with state and with real resources via providers. Here the kreuzwerker/docker provider (~> 3.0, installed 3.9.0) manages Docker objects instead of cloud ones.',
  },
  {
    title: 'Why does Terraform state matter?',
    learning:
      'Terraform keeps a notebook of what it created, including each container’s unique ID. That notebook is how it knows which real things belong to it.',
    engineer:
      'terraform.tfstate maps resource addresses (docker_container.web) to real object IDs. Refresh re-reads those IDs; an object whose ID no longer exists is dropped from state and planned for creation.',
  },
  {
    title: 'How does drift create vulnerabilities?',
    learning:
      'A "temporary" change can quietly open a door: turning on debug mode, or making a service reachable from the whole network instead of just one machine.',
    engineer:
      'Security baselines are encoded in code (localhost binding, DEBUG=false). Out-of-band changes bypass review and can violate them silently, e.g. 0.0.0.0 binding or debug enabled in prod.',
  },
  {
    title: 'Detecting vs recovering',
    learning:
      'Detecting is noticing that something changed. Recovering is putting it back. They are different jobs, and recovery sometimes needs a human decision first.',
    engineer:
      'Detection = plan/refresh + inventory comparison producing a report. Recovery = revert (terraform apply) or adopt (update main.tf via merge request). Some conflicts, like Scenario 2, need manual intervention before apply can succeed.',
  },
]

export const flowLanes: FlowLane[] = [
  {
    title: 'Provisioning: what should run',
    tone: 'signal',
    edges: ['terraform apply records IDs', 'provider reads/writes via Docker API', 'creates & configures'],
    nodes: [
      {
        id: 'config',
        label: 'Terraform configuration',
        sub: 'main.tf',
        evidence: 'verified',
        learning: 'The blueprint: which image to run and exactly how the container must be configured.',
        engineer:
          'docker_image.web (nginx:1.27-alpine, keep_locally) and docker_container.web: 256 MB / 512 MB swap, restart unless-stopped, 127.0.0.1:8081→80, APP_ENV=prod, DEBUG=false, bridge network, labels owner & managed-by.',
      },
      {
        id: 'state',
        label: 'Terraform state',
        sub: 'terraform.tfstate (local backend)',
        evidence: 'verified',
        learning: 'Terraform’s notebook of what it built, including the container’s unique ID.',
        engineer:
          'Local backend. Tracks docker_container.web by container ID and docker_image.web by image ID. CI can point at the same file through TF_STATE_PATH.',
      },
      {
        id: 'provider',
        label: 'Docker provider',
        sub: 'kreuzwerker/docker 3.9.0',
        evidence: 'verified',
        learning: 'The translator between Terraform and Docker.',
        engineer: 'Constraint ~> 3.0, locked to 3.9.0 in .terraform.lock.hcl. Talks to the local Docker engine.',
      },
      {
        id: 'container',
        label: 'Container: payments-web',
        sub: 'nginx:1.27-alpine · 127.0.0.1:8081',
        evidence: 'verified',
        learning: 'The managed "server". It stands in for a cloud app such as an Azure App Service.',
        engineer:
          'Only reachable from the local machine. Port 8081 because a Java process already used 8080 on the development machine.',
      },
    ],
  },
  {
    title: 'Detection: what actually runs',
    tone: 'amber',
    edges: [
      'docker update / rm / run',
      'detector runs',
      'plan + state + inventory',
      'report written',
      'human decides',
    ],
    nodes: [
      {
        id: 'simulate',
        label: 'Drift simulation',
        sub: 'simulate-overnight-change.sh 1|2|3',
        evidence: 'verified',
        learning: 'A script that plays the part of "someone changed it by hand overnight".',
        engineer: 'Scenario 1: docker update. Scenario 2: rm + run with different settings. Scenario 3: rm.',
      },
      {
        id: 'docker',
        label: 'Docker environment changes',
        sub: 'out-of-band change',
        evidence: 'verified',
        learning: 'The real container no longer matches the blueprint, and nobody updated the code.',
        engineer: 'Changes bypass Terraform entirely, so state still describes the approved configuration.',
      },
      {
        id: 'check',
        label: 'Drift check',
        sub: 'scripts/drift-check.sh',
        evidence: 'verified',
        learning: 'The detector. It asks Terraform what changed and lists every container Docker knows about.',
        engineer:
          'terraform init → plan -out=plan.bin → show -json (plan.json, state.json) → docker inspect $(docker ps -aq) → inventory.json. Exit 0 = no drift, 2 = drift, 1 = error.',
      },
      {
        id: 'compare',
        label: 'Terraform / Docker comparison',
        sub: 'scripts/drift_report.py',
        evidence: 'verified',
        learning: 'Compares "what the code says" with "what is really running", setting by setting.',
        engineer:
          'Uses resource_drift and resource_changes from the plan; diffs before/after while ignoring noisy attributes; flags containers whose ID is not in state as unmanaged, with risk flags.',
      },
      {
        id: 'report',
        label: 'Drift report',
        sub: 'drift-report.md',
        evidence: 'verified',
        learning: 'A readable summary: what drifted, what is unmanaged, and what terraform apply would do.',
        engineer: 'Markdown tables with HIGH/review risk, a planned-actions list and a revert-or-adopt next step.',
      },
      {
        id: 'recover',
        label: 'Investigation & recovery',
        sub: 'engineer: revert or adopt',
        evidence: 'verified',
        learning: 'A person decides: put it back (revert) or accept the change into the code (adopt).',
        engineer: 'Revert with terraform apply (plus manual cleanup in Scenario 2) or adopt by editing main.tf in a merge request.',
      },
    ],
  },
]

export const desiredConfig: [string, string][] = [
  ['Container name', 'payments-web'],
  ['Image', 'nginx:1.27-alpine'],
  ['Memory / swap', '256 MB / 512 MB'],
  ['Restart policy', 'unless-stopped'],
  ['Port binding', '127.0.0.1:8081 → 80'],
  ['Environment', 'APP_ENV=prod, DEBUG=false'],
  ['Network', 'bridge'],
  ['Labels', 'owner=mukta, managed-by=terraform'],
  ['Backend', 'local'],
  ['Provider', 'kreuzwerker/docker ~> 3.0 (3.9.0)'],
]

export const files: { path: string; role: string }[] = [
  { path: 'main.tf', role: 'The approved configuration: "what the code says should be running".' },
  { path: 'scripts/drift-check.sh', role: 'Runs terraform plan, exports plan and state as JSON, inventories all Docker containers, then builds the report. Sets exit code 0/2/1.' },
  { path: 'scripts/drift_report.py', role: 'Turns plan.json, state.json and inventory.json into drift-report.md and returns exit code 2 on drift or unmanaged resources.' },
  { path: 'scripts/open_issue.py', role: 'In GitLab CI only: opens an issue "Config drift detected: payments-web" (label sec::drift) or comments on the existing open one.' },
  { path: 'scripts/simulate-overnight-change.sh', role: 'Three hand-change scenarios against the payments-web container only.' },
  { path: '.gitlab-ci.yml', role: 'Scheduled or manual job on a laptop runner (tag drift-demo); fails red on drift; keeps report and plan as artifacts for 30 days.' },
  { path: '.gitignore', role: 'Keeps state files, plans, inventory and reports out of Git.' },
  { path: 'README.md', role: 'Setup, demo script and Azure mapping.' },
]

export const algorithm: { title: string; text: string }[] = [
  { title: 'Refresh and plan', text: 'terraform plan re-reads the real container by its ID and compares it with main.tf. Changes made outside Terraform appear in resource_drift.' },
  { title: 'Export as JSON', text: 'terraform show -json writes the plan (plan.json) and the current state (state.json) in machine-readable form.' },
  { title: 'Inventory Docker', text: 'docker inspect on every container from docker ps -aq, including stopped ones, gives inventory.json.' },
  { title: 'Filter real drift', text: 'Keeps drift entries where the resource was deleted, a readable setting changed, or a fix is planned. Ignores noisy attributes such as IDs and network data.' },
  { title: 'Find unmanaged containers', text: 'Any container whose ID is not in Terraform state is unmanaged. It is flagged for 0.0.0.0 bindings, DEBUG=true, or a managed-by=terraform label without being in state.' },
  { title: 'Rate and report', text: 'Changes to ports, env, ip, privileged, network_mode, user or capabilities are HIGH; others are "review". Lists what terraform apply would do and exits 2.' },
]

// ---------- Scenario simulator ----------

export interface AttrRow {
  key: string
  expected: string
  actual: string
  restored: string
  risk?: 'HIGH' | 'review'
}

export interface Scenario {
  id: string
  short: string
  title: string
  learning: string
  engineer: string
  command: string
  changes: string[]
  rows: AttrRow[]
  detection: { evidence: Evidence; label: string; lines: { text: string; tone?: 'alert' | 'amber' | 'teal' }[]; note: string }
  severity: { level: string; tone: 'amber' | 'alert'; text: string }
  recovery: { evidence: Evidence; commands: string[]; text: string }
  limitation: string
}

export const scenarios: Scenario[] = [
  {
    id: 's1',
    short: 'Scenario 1',
    title: 'Unauthorised resource configuration change',
    learning: 'An engineer "temporarily" gives the server more memory and changes how it restarts, then forgets to undo it.',
    engineer: 'docker update changes resource limits and restart policy on the same container ID, so Terraform still tracks it and sees changed attributes.',
    command: './scripts/simulate-overnight-change.sh 1',
    changes: ['docker update --memory 1g --memory-swap 1g --restart always payments-web'],
    rows: [
      { key: 'Container identity', expected: 'payments-web (tracked ID 856a…)', actual: 'payments-web (same ID 856a…)', restored: 'same ID 856a…, updated in place' },
      { key: 'memory', expected: '256 MB', actual: '1024 MB', restored: '256 MB', risk: 'review' },
      { key: 'memory_swap', expected: '512 MB', actual: '1024 MB', restored: '512 MB', risk: 'review' },
      { key: 'restart', expected: 'unless-stopped', actual: 'always', restored: 'unless-stopped', risk: 'review' },
      { key: 'ports', expected: '127.0.0.1:8081 → 80', actual: '127.0.0.1:8081 → 80', restored: '127.0.0.1:8081 → 80' },
      { key: 'env', expected: 'APP_ENV=prod, DEBUG=false', actual: 'APP_ENV=prod, DEBUG=false', restored: 'APP_ENV=prod, DEBUG=false' },
    ],
    detection: {
      evidence: 'verified',
      label: 'Excerpt from the real drift report (4 Nov 2026, 13:45)',
      lines: [
        { text: '**Drift found:** 1 managed resource(s), 31 unmanaged.', tone: 'amber' },
        { text: '| Setting | Code says | Actually running | Risk |' },
        { text: '| `memory` | `256` | `1024` | review |', tone: 'amber' },
        { text: '| `memory_swap` | `512` | `1024` | review |', tone: 'amber' },
        { text: '| `restart` | `unless-stopped` | `always` | review |', tone: 'amber' },
        { text: '- `docker_container.web`: update', tone: 'teal' },
      ],
      note: 'Unmanaged rows withheld. All three changes are rated "review" because memory and restart are not on the HIGH list.',
    },
    severity: {
      level: 'Review: reliability and resource governance',
      tone: 'amber',
      text: 'Not on the script’s HIGH list, but unapproved resource limits change cost, capacity and failure behaviour. "always" also restarts a container someone deliberately stopped.',
    },
    recovery: {
      evidence: 'verified',
      commands: ['terraform apply -auto-approve', '# ~ memory      = 1024 -> 256', '# ~ memory_swap = 1024 -> 512', '# ~ restart     = "always" -> "unless-stopped"', '# Plan: 0 to add, 1 to change, 0 to destroy.'],
      text: 'Terraform updated the existing container in place: "Modifications complete after 0s", same container ID 856a… before and after. Docker can change memory and restart policy on a running container, so no replacement was needed.',
    },
    limitation: 'Recovery overwrites the change. If it was actually needed, the right fix is to adopt it by updating main.tf through review.',
  },
  {
    id: 's2',
    short: 'Scenario 2',
    title: 'Container replaced outside Terraform',
    learning: 'Someone debugging production deletes the server and starts a look-alike with the same name, but opens it to the whole network and turns debug mode on.',
    engineer: 'rm + run creates a new container ID. Terraform’s tracked ID is gone, so the managed resource is "missing" and the impostor is an unmanaged container holding the name payments-web.',
    command: './scripts/simulate-overnight-change.sh 2',
    changes: [
      'IMAGE=$(docker inspect -f \'{{.Config.Image}}\' payments-web)',
      'docker rm -f payments-web',
      'docker run -d --name payments-web -p 0.0.0.0:8082:80 -e APP_ENV=prod -e DEBUG=true --memory 256m --memory-swap 512m --restart unless-stopped --label owner=mukta --label managed-by=terraform "$IMAGE"',
    ],
    rows: [
      { key: 'Container identity', expected: 'payments-web (tracked ID 856a…)', actual: 'payments-web (NEW ID d3ff…, not in state)', restored: 'new Terraform-managed container (5f1f…)' },
      { key: 'ports', expected: '127.0.0.1:8081 → 80', actual: '0.0.0.0:8082 → 80', restored: '127.0.0.1:8081 → 80', risk: 'HIGH' },
      { key: 'env DEBUG', expected: 'false', actual: 'true', restored: 'false', risk: 'HIGH' },
      { key: 'env APP_ENV', expected: 'prod', actual: 'prod', restored: 'prod' },
      { key: 'memory / swap', expected: '256 / 512 MB', actual: '256 / 512 MB', restored: '256 / 512 MB' },
      { key: 'restart', expected: 'unless-stopped', actual: 'unless-stopped', restored: 'unless-stopped' },
      { key: 'labels', expected: 'owner, managed-by=terraform', actual: 'owner, managed-by=terraform', restored: 'owner, managed-by=terraform' },
    ],
    detection: {
      evidence: 'verified',
      label: 'Excerpt from the real drift report (4 Nov 2026, 13:47)',
      lines: [
        { text: '**Drift found:** 1 managed resource(s), 32 unmanaged.', tone: 'amber' },
        { text: '## docker_container.web' },
        { text: 'Resource is **missing**: it was deleted outside the code.', tone: 'alert' },
        { text: '| `payments-web` | `sha256:6769dc3a…` | `0.0.0.0:8082->80/tcp` |', tone: 'amber' },
        { text: '  HIGH: exposed on all interfaces; DEBUG=true; claims managed-by=terraform but is not in state', tone: 'alert' },
        { text: '- `docker_container.web`: create', tone: 'teal' },
      ],
      note: 'Unmanaged count rose from 31 to 32: the impostor itself is the extra unmanaged container. Unrelated rows withheld.',
    },
    severity: {
      level: 'HIGH: security exposure',
      tone: 'alert',
      text: '0.0.0.0 publishes the port on every host interface instead of localhost only. DEBUG=true can leak internals. And the "managed-by=terraform" label is a lie: labels are not proof of ownership.',
    },
    recovery: {
      evidence: 'verified',
      commands: ['terraform apply -auto-approve   # fails: name conflict', 'docker ps -a --filter "name=payments-web"', 'terraform state list', 'docker rm -f payments-web', 'terraform apply -auto-approve   # 1 added'],
      text: 'The first apply failed: Docker reported the name "/payments-web" already in use by container d3ff…. After inspecting, only the replacement demo container was removed, and the second apply recreated the approved container ("Creation complete after 1s", new ID 5f1f…).',
    },
    limitation: 'Not an automatic recovery. Terraform will not adopt an unrelated container just because it has the same name. A human had to inspect and remove the impostor first.',
  },
  {
    id: 's3',
    short: 'Scenario 3',
    title: 'Managed container deleted',
    learning: 'Someone deletes the server. The blueprint still says it should exist.',
    engineer: 'docker rm -f removes the tracked container. Refresh finds the ID missing, drops it from state and plans a create.',
    command: './scripts/simulate-overnight-change.sh 3',
    changes: ['docker rm -f payments-web'],
    rows: [
      { key: 'Container identity', expected: 'payments-web (tracked ID)', actual: 'missing', restored: 'payments-web (new ID)' },
      { key: 'memory / swap', expected: '256 / 512 MB', actual: '-', restored: '256 / 512 MB' },
      { key: 'restart', expected: 'unless-stopped', actual: '-', restored: 'unless-stopped' },
      { key: 'ports', expected: '127.0.0.1:8081 → 80', actual: '-', restored: '127.0.0.1:8081 → 80' },
      { key: 'env', expected: 'APP_ENV=prod, DEBUG=false', actual: '-', restored: 'APP_ENV=prod, DEBUG=false' },
    ],
    detection: {
      evidence: 'verified',
      label: 'Excerpt from the real drift-report.md',
      lines: [
        { text: '**Drift found:** 1 managed resource(s), 31 unmanaged.', tone: 'amber' },
        { text: '## docker_container.web' },
        { text: 'Resource is **missing**: it was deleted outside the code.', tone: 'alert' },
        { text: '- `docker_container.web`: create', tone: 'teal' },
      ],
      note: 'Captured 2026-11-03 14:45 and reproduced on 2026-11-04 13:50 with the same result. The 31 unmanaged entries are unrelated containers; their details are withheld.',
    },
    severity: {
      level: 'Availability: service missing',
      tone: 'amber',
      text: 'The service is simply gone. Not a confidentiality issue on its own, but an outage and a sign that someone could delete managed infrastructure without review.',
    },
    recovery: {
      evidence: 'verified',
      commands: ['terraform apply -auto-approve'],
      text: 'Terraform recreated the container from main.tf both times. Run 1: container 9ad1… replaced by 856a… (state serial 12 → 14). Run 2: 5f1f… replaced by 41a9… ("Creation complete after 1s"). New ID, identical approved settings.',
    },
    limitation: 'Recreation restores configuration, not data. A stateless nginx container loses nothing; a database container would need backups.',
  },
]

export const conflictTrack: TimelineTrack[] = [
  {
    id: 'conflict',
    label: 'Scenario 2 troubleshooting',
    summary: 'Interactive walkthrough of what really happened in Scenario 2, built from the captured terminal output (4 Nov 2026). No commands run from this page.',
    steps: [
      {
        title: 'The original resource exists',
        actor: 'Terraform',
        evidence: 'verified',
        body: 'payments-web runs with the approved settings. Terraform state links docker_container.web to that container’s unique ID.',
        detail: 'Identity in Docker is the container ID. The name is just a unique, human-friendly alias.',
      },
      {
        title: 'The original is deleted',
        actor: 'Simulation script',
        evidence: 'verified',
        body: 'The script removes the Terraform-managed container.',
        command: 'docker rm -f payments-web',
      },
      {
        title: 'A replacement takes the name',
        actor: 'Simulation script',
        evidence: 'verified',
        body: 'A new container is started with the same name but a different ID, bound to 0.0.0.0:8082 with DEBUG=true.',
        command: 'docker run -d --name payments-web -p 0.0.0.0:8082:80 -e DEBUG=true ...',
      },
      {
        title: 'State and reality disagree',
        actor: 'Terraform refresh',
        evidence: 'verified',
        body: 'Terraform looks for its container by ID, cannot find it, and treats the managed resource as missing. It knows nothing about the replacement. The drift report lists the replacement as an unmanaged HIGH-risk container.',
        detail: 'Proof: the later recovery apply refreshed only docker_image.web, so docker_container.web had already been dropped from state.',
      },
      {
        title: 'terraform apply hits a name conflict',
        actor: 'Docker',
        evidence: 'verified',
        body: 'Terraform tries to create the approved container. Docker refuses: the name is already taken by the replacement.',
        command: 'Error: Unable to create container: Error response from daemon: Conflict.\nThe container name "/payments-web" is already in use by container "d3ff…".\nYou have to remove (or rename) that container to be able to reuse that name.\n\n  with docker_container.web,\n  on main.tf line 24, in resource "docker_container" "web"',
      },
      {
        title: 'The engineer inspects',
        actor: 'Engineer',
        evidence: 'reported',
        body: 'Check which container holds the name, and what Terraform actually tracks.',
        command: 'docker ps -a --filter "name=payments-web"\nterraform state list\n# state contained only: docker_image.web',
      },
      {
        title: 'Remove only the replacement',
        actor: 'Engineer',
        evidence: 'verified',
        body: 'The replacement demo container is removed. Nothing else is touched: no other containers, and no state surgery.',
        command: 'docker rm -f payments-web',
        detail: 'This is a Docker operation. It is NOT terraform state rm, which was not used and would only make Terraform forget a resource.',
      },
      {
        title: 'Terraform recreates the approved container',
        actor: 'Terraform',
        evidence: 'verified',
        body: 'With the name free, apply succeeds: 127.0.0.1:8081, DEBUG=false, 256/512 MB, unless-stopped, all restored.',
        command: 'terraform apply -auto-approve\n...\ndocker_container.web: Creation complete after 1s [id=5f1f…]\nApply complete! Resources: 1 added, 0 changed, 0 destroyed.',
      },
    ],
  },
]

export const stateVsDocker: { op: string; what: string; used: boolean }[] = [
  { op: 'docker rm -f payments-web', what: 'Deletes a real container from Docker. Terraform state is not edited.', used: true },
  { op: 'terraform state rm docker_container.web', what: 'Makes Terraform forget a resource. The real container keeps running, now unmanaged.', used: false },
  { op: 'terraform import docker_container.web <id>', what: 'Adopts an existing container into state. Would have adopted the insecure impostor, which is wrong here.', used: false },
  { op: 'terraform apply', what: 'Makes reality match main.tf: updates in place, or creates what is missing.', used: true },
]

export const unmanagedStats = [
  { n: '31', label: 'Unmanaged containers listed' },
  { n: '23', label: 'Running' },
  { n: '8', label: 'Stopped (exited)' },
  { n: '5', label: 'Flagged for 0.0.0.0 bindings, 4 of them stopped' },
]

export interface Lesson {
  title: string
  evidence: Evidence
  symptom: string
  error?: string
  cause: string
  investigate: string
  avoid: string
  fix: string
  lesson: string
}

export const lessons: Lesson[] = [
  {
    title: 'Port 8080 was already taken',
    evidence: 'reported',
    symptom: 'The container could not publish its port on 8080.',
    cause: 'An existing Java process on the development machine already listened on 8080.',
    investigate: 'Identify what owns the port before changing anything (for example netstat -ano | findstr :8080 in PowerShell).',
    avoid: 'Killing an unknown process just to free the port.',
    fix: 'Changed the binding to 127.0.0.1:8081 in main.tf. The README still shows 8080 in one curl example: a known documentation gap.',
    lesson: 'Lab environments share a machine with other work. Choose ports deliberately and document why.',
  },
  {
    title: 'Scenario 2 container-name conflict',
    evidence: 'verified',
    symptom: 'terraform apply failed after Scenario 2.',
    error: 'Error: Unable to create container: Error response from daemon: Conflict. The container name "/payments-web" is already in use by container "d3ff…". You have to remove (or rename) that container to be able to reuse that name.',
    cause: 'Terraform tracks containers by ID. The replacement had a new ID but the same name, so Terraform planned a create and Docker rejected the duplicate name.',
    investigate: 'docker ps -a --filter "name=payments-web" and terraform state list (only docker_image.web remained).',
    avoid: 'terraform state rm (not needed), terraform import of the insecure impostor, or deleting containers by broad filters.',
    fix: 'docker rm -f payments-web (the demo replacement only), then terraform apply -auto-approve.',
    lesson: 'A matching name or label is not identity. Recovery can require a human decision before automation works.',
  },
  {
    title: 'How Terraform state really behaves',
    evidence: 'verified',
    symptom: 'After a deletion, state loses the container and then gains a new one; after an in-place change, the ID stays the same.',
    cause: 'Refresh drops resources whose IDs no longer exist; apply recreates them and records the new ID. In-place updates keep the ID.',
    investigate: 'Follow the IDs: 856a… kept through Scenario 1, replaced by 5f1f… in Scenario 2 and by 41a9… in Scenario 3.',
    avoid: 'Editing terraform.tfstate by hand.',
    fix: 'Let plan/apply reconcile; keep state out of Git (.gitignore covers *.tfstate).',
    lesson: 'State is Terraform’s memory of identity. Understanding it explains both drift detection and recovery failures.',
  },
  {
    title: '31 unmanaged containers on the lab machine',
    evidence: 'verified',
    symptom: 'Every drift report listed 31 unmanaged containers, and the check could never return "No drift".',
    cause: 'drift-check.sh inventories every container, including stopped ones, and drift_report.py exits 2 whenever any unmanaged container exists. The machine hosts other projects.',
    investigate: 'Review ownership and context, not just the HIGH flag. 4 of the 5 flagged 0.0.0.0 bindings were on stopped containers: configured, not live.',
    avoid: 'Deleting, stopping or adopting unrelated containers. The POC must never touch them.',
    fix: 'Documented as a limitation. A real deployment needs an approved inventory, ownership labels and scoping.',
    lesson: 'Unmanaged does not mean malicious. Inventory without ownership context produces noise.',
  },
]

export const recoveryProcedures: { title: string; when: string; steps: string }[] = [
  { title: 'Revert: settings changed (Scenario 1)', when: 'Same container, different settings.', steps: './scripts/drift-check.sh\nterraform apply -auto-approve' },
  { title: 'Revert: name held by a replacement (Scenario 2)', when: 'Managed resource missing, impostor holds the name.', steps: 'docker ps -a --filter "name=payments-web"\nterraform state list\ndocker rm -f payments-web   # demo container only\nterraform apply -auto-approve' },
  { title: 'Revert: container deleted (Scenario 3)', when: 'Managed resource missing, name free.', steps: 'terraform apply -auto-approve' },
  { title: 'Adopt: the change was right', when: 'The manual change should become the new baseline.', steps: '# edit main.tf to match, open a merge request,\n# review, then: terraform apply' },
]

export const limitations: string[] = [
  'Runs on local Docker standing in for a cloud; no real cloud resources are involved.',
  'Detection runs only when drift-check.sh is executed. There is no real-time monitoring.',
  'Unmanaged inventory includes stopped containers and reports configured port bindings, not live exposure.',
  'Any unmanaged container makes the check exit 2, so a shared machine never reports "No drift".',
  'Risk rating is a fixed keyword list; memory and restart changes are only "review".',
  'GitLab CI job and open_issue.py are configured but scheduled runs and created issues have not been evidenced yet.',
  'The Scenario 2 inspection commands (docker ps -a, terraform state list) are reported by the author; their output was not captured.',
  'Recovery of name conflicts (Scenario 2) requires manual action.',
]

export const futureEnhancements: string[] = [
  'Scope the inventory to labelled or owned resources to cut noise.',
  'Separate exit codes for managed drift and unmanaged-only findings.',
  'Distinguish running from stopped containers in risk flags.',
  'Run the same flow against a real cloud (azurerm provider) as described in the README.',
  'Add near-real-time detection from cloud activity logs.',
]

export interface ReproStep {
  title: string
  explain: string
  cmd?: string
  warn?: string
}

export const reproSteps: ReproStep[] = [
  {
    title: 'Install the prerequisites',
    explain: 'Docker Desktop with WSL2 integration enabled, an Ubuntu WSL2 terminal, Terraform 1.6 or newer (from HashiCorp’s apt repository), and Python 3 (already in Ubuntu). Then check that each tool is installed:',
    cmd: 'docker --version\nterraform -version\npython3 --version',
  },
  {
    title: 'Enter the project in Ubuntu (WSL)',
    explain: 'All remaining commands run in the Ubuntu terminal, inside the project folder.',
    cmd: 'cd ~/config-drift-demo\nchmod +x scripts/*.sh',
  },
  {
    title: 'Initialise Terraform and inspect the plan',
    explain: 'init downloads the Docker provider. plan shows what would be created, without changing anything.',
    cmd: 'terraform init\nterraform plan',
  },
  {
    title: 'Deploy the approved state',
    explain: 'Creates payments-web. Then confirm nginx answers on localhost only.',
    cmd: 'terraform apply\ncurl http://127.0.0.1:8081',
    warn: 'Creates a container named payments-web and uses host port 8081. Make sure neither is in use.',
  },
  {
    title: 'Run the drift check',
    explain: 'On a clean Docker host this reports "No drift" (exit 0). On a machine with other containers it lists them as unmanaged and exits 2.',
    cmd: './scripts/drift-check.sh',
  },
  {
    title: 'Run a scenario, detect, recover',
    explain: 'Run one scenario at a time, check, then recover before the next.',
    cmd: './scripts/simulate-overnight-change.sh 1   # modifies the container\n./scripts/drift-check.sh\nterraform apply -auto-approve',
    warn: 'Scenario 1 modifies payments-web. Scenarios 2 and 3 DELETE it (docker rm -f payments-web). Run only in an isolated lab, never against production.',
  },
  {
    title: 'Scenario 2 recovery',
    explain: 'Expect the name conflict on the first apply. Inspect, remove only the demo replacement, apply again.',
    cmd: './scripts/simulate-overnight-change.sh 2\n./scripts/drift-check.sh\ndocker ps -a --filter "name=payments-web"\nterraform state list\ndocker rm -f payments-web\nterraform apply -auto-approve',
  },
  {
    title: 'Clean up',
    explain: 'Removes the Terraform-managed container. The nginx image stays because keep_locally = true.',
    cmd: 'terraform destroy',
  },
]

export const commonErrors: { error: string; fix: string }[] = [
  { error: 'Bind for 127.0.0.1:8081 failed: port is already allocated', fix: 'Another process uses the port. Identify it first; change the port in main.tf only if needed.' },
  { error: 'Conflict. The container name "/payments-web" is already in use.', fix: 'A container outside Terraform holds the name. Inspect it; if it is the demo replacement, docker rm -f payments-web, then apply.' },
  { error: 'permission denied while trying to connect to the Docker daemon socket', fix: 'Enable WSL integration for Ubuntu in Docker Desktop settings, or add your user to the docker group and restart the terminal.' },
  { error: 'terraform: command not found', fix: 'Install Terraform inside Ubuntu (WSL), not only on Windows.' },
]

export const quiz: QuizQuestion[] = [
  {
    q: 'What does DEBUG=true imply in Scenario 2?',
    options: ['Faster performance', 'Debug output may expose internal details: never acceptable in prod', 'Logging is disabled', 'Nothing, it is ignored by nginx'],
    answer: 1,
    explain: 'main.tf states "debug must never be on in prod". The detector flags DEBUG=true on unmanaged containers. In a real app it can leak stack traces and internals.',
  },
  {
    q: 'Why is 0.0.0.0 different from 127.0.0.1?',
    options: ['They are identical', '0.0.0.0 publishes the port on all host interfaces; 127.0.0.1 only on the local machine', '127.0.0.1 is public', '0.0.0.0 blocks traffic'],
    answer: 1,
    explain: 'A 0.0.0.0 binding makes the service reachable from other machines on the network: the demo’s stand-in for "opened to the internet".',
  },
  {
    q: 'Why did terraform apply fail with a name conflict in Scenario 2?',
    options: ['Terraform was out of date', 'The image was missing', 'Terraform tracks containers by ID; a different container already held the name', 'Port 8080 was busy'],
    answer: 2,
    explain: 'The tracked ID was gone, so Terraform tried to create a new container, and Docker refused because the replacement still used the name payments-web.',
  },
  {
    q: 'Does an unmanaged container automatically mean a malicious container?',
    options: ['Yes, always', 'No, it needs review against ownership and context', 'Only if it is running', 'Only if it uses nginx'],
    answer: 1,
    explain: 'The 31 unmanaged containers were unrelated development projects. Unmanaged means "not in this Terraform state", not "attack".',
  },
  {
    q: 'How did Terraform recover Scenario 1?',
    options: ['Deleted and recreated the container', 'Updated the existing container in place', 'Imported a new container', 'It could not recover'],
    answer: 1,
    explain: 'Memory and restart policy can be changed on a running container, so Terraform updated it in place.',
  },
  {
    q: 'Which statement about terraform state rm is true here?',
    options: ['It was used to fix Scenario 2', 'It deletes the Docker container', 'It only makes Terraform forget a resource, and it was not used', 'It restores DEBUG=false'],
    answer: 2,
    explain: 'State removal and container deletion are different operations. The real fix was docker rm -f on the demo replacement, then apply.',
  },
]
