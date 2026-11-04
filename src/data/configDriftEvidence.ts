// Transcribed from the author's terminal screenshots (4 November 2026) and the
// uploaded report/plan files. Redactions: shell prompt (user, host, local path)
// replaced by "$", container/image IDs shortened, unrelated container rows withheld,
// long Terraform attribute lists shortened with "...". Alignment whitespace condensed.

export interface EvidenceLog {
  id: string
  scenario: string
  title: string
  code: string
  shows: string
  proves: string
  learn: string
}

export const evidenceLogs: EvidenceLog[] = [
  {
    id: 'baseline',
    scenario: 'Baseline',
    title: 'Approved state is running',
    code: `$ terraform --version
Terraform v1.17.1
on linux_amd64
+ provider registry.terraform.io/kreuzwerker/docker v3.9.0

$ terraform plan
docker_image.web: Refreshing state... [id=sha256:6769dc3a…nginx:1.27-alpine]
docker_container.web: Refreshing state... [id=856ab6d7…]

No changes. Your infrastructure matches the configuration.

$ docker ps --filter "name=payments-web"
CONTAINER ID   IMAGE          STATUS          PORTS                    NAMES
856ab6d7e8b6   6769dc3a703c   Up 51 seconds   127.0.0.1:8081->80/tcp   payments-web

$ curl http://127.0.0.1:8081
<!DOCTYPE html>
...
<title>Welcome to nginx!</title>`,
    shows: 'Tool versions, a clean plan, the running container and a localhost-only response.',
    proves: 'Before any scenario, reality matched main.tf and the service was bound to 127.0.0.1:8081.',
    learn: '"No changes" is the baseline that every drift is measured against.',
  },
  {
    id: 's1-detect',
    scenario: 'Scenario 1',
    title: 'Resource change detected',
    code: `$ ./scripts/simulate-overnight-change.sh 1
Scenario 1: an engineer 'temporarily' bumps memory and restart policy
payments-web
Done. Now run ./scripts/drift-check.sh

$ ./scripts/drift-check.sh
# Config drift report

Checked: 2026-11-04 13:45

**Drift found:** 1 managed resource(s), 31 unmanaged.

## docker_container.web

| Setting | Code says | Actually running | Risk |
|---|---|---|---|
| \`memory\` | \`256\` | \`1024\` | review |
| \`memory_swap\` | \`512\` | \`1024\` | review |
| \`restart\` | \`unless-stopped\` | \`always\` | review |

## Unmanaged resources (exist, but not in code)
[31 rows withheld: unrelated containers]

## What \`terraform apply\` would do to fix it

- \`docker_container.web\`: update

>>> DRIFT DETECTED (full plan in plan.txt)`,
    shows: 'The three changed settings, their expected and actual values, and the planned fix.',
    proves: 'The detector caught an in-place change and correctly proposed "update", not "create".',
    learn: 'When the container ID is unchanged, drift shows up as a setting-by-setting difference.',
  },
  {
    id: 's1-recover',
    scenario: 'Scenario 1',
    title: 'Recovered in place',
    code: `$ terraform apply -auto-approve
  ~ update in-place

  # docker_container.web will be updated in-place
  ~ resource "docker_container" "web" {
        id          = "856ab6d7…"
      ~ memory      = 1024 -> 256
      ~ memory_swap = 1024 -> 512
        name        = "payments-web"
      ~ restart     = "always" -> "unless-stopped"
        # (47 unchanged attributes hidden)
        # (3 unchanged blocks hidden)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
docker_container.web: Modifying... [id=856ab6d7…]
docker_container.web: Modifications complete after 0s [id=856ab6d7…]

Apply complete! Resources: 0 added, 1 changed, 0 destroyed.`,
    shows: 'Terraform reverting the three settings on the same container.',
    proves: 'Recovery was an in-place update: the container ID stayed 856ab6d7….',
    learn: 'Not every drift needs a rebuild; Terraform changes only what differs.',
  },
  {
    id: 's2-detect',
    scenario: 'Scenario 2',
    title: 'Impostor container detected',
    code: `$ ./scripts/simulate-overnight-change.sh 2
Scenario 2: someone debugging prod exposes it to the network and turns DEBUG on
payments-web
d3ff832c…
Done. Now run ./scripts/drift-check.sh

$ ./scripts/drift-check.sh
# Config drift report

Checked: 2026-11-04 13:47

**Drift found:** 1 managed resource(s), 32 unmanaged.

## docker_container.web

Resource is **missing**: it was deleted outside the code.

## Unmanaged resources (exist, but not in code)

| Name | Image | Ports | Risk |
|---|---|---|---|
| \`payments-web\` | \`sha256:6769dc3a…\` | \`0.0.0.0:8082->80/tcp\` | HIGH: exposed on all interfaces; DEBUG=true; claims managed-by=terraform but is not in state |
[31 rows withheld: unrelated containers]

## What \`terraform apply\` would do to fix it

- \`docker_container.web\`: create

>>> DRIFT DETECTED (full plan in plan.txt)`,
    shows: 'The managed container reported missing, and the same-named replacement flagged with all three risk flags.',
    proves: 'The security problems (0.0.0.0, DEBUG=true, fake managed-by label) were caught by the unmanaged-container check, not the attribute diff.',
    learn: 'A replaced resource looks like "missing + something new", not like "changed".',
  },
  {
    id: 's2-conflict',
    scenario: 'Scenario 2',
    title: 'First recovery attempt fails',
    code: `$ terraform apply -auto-approve
docker_image.web: Refreshing state... [id=sha256:6769dc3a…nginx:1.27-alpine]
docker_container.web: Refreshing state... [id=856ab6d7…]
...
  # docker_container.web will be created
...
Plan: 1 to add, 0 to change, 0 to destroy.
docker_container.web: Creating...

Error: Unable to create container: Error response from daemon: Conflict. The
container name "/payments-web" is already in use by container "d3ff832c…". You
have to remove (or rename) that container to be able to reuse that name.

  with docker_container.web,
  on main.tf line 24, in resource "docker_container" "web":
  24: resource "docker_container" "web" {`,
    shows: 'Terraform planning a create, and Docker rejecting the duplicate name held by container d3ff….',
    proves: 'Terraform does not adopt a container just because it has the expected name.',
    learn: 'Automation stops at ambiguity, and a human has to decide what the impostor is.',
  },
  {
    id: 's2-recover',
    scenario: 'Scenario 2',
    title: 'Recovered after removing the impostor',
    code: `$ docker rm -f payments-web
payments-web

$ terraform apply -auto-approve
docker_image.web: Refreshing state... [id=sha256:6769dc3a…nginx:1.27-alpine]
...
  # docker_container.web will be created
  + resource "docker_container" "web" {
      + env = [
          + "APP_ENV=prod",
          + "DEBUG=false",
        ]
      + memory      = 256
      + memory_swap = 512
      + name        = "payments-web"
      + restart     = "unless-stopped"
      + ports {
          + external = 8081
          + internal = 80
          + ip       = "127.0.0.1"
          + protocol = "tcp"
        }
      ...
    }

Plan: 1 to add, 0 to change, 0 to destroy.
docker_container.web: Creating...
docker_container.web: Creation complete after 1s [id=5f1f216f…]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.`,
    shows: 'Removing only the demo replacement, then Terraform recreating the approved container.',
    proves: 'Only docker_image.web was refreshed, confirming the container had left state; the new container 5f1f… has 127.0.0.1:8081 and DEBUG=false.',
    learn: 'docker rm (delete a real container) and terraform state rm (forget a resource) are different tools. Only the first was needed.',
  },
  {
    id: 's3',
    scenario: 'Scenario 3',
    title: 'Deletion detected and recreated (second run)',
    code: `$ ./scripts/simulate-overnight-change.sh 3
Scenario 3: someone deletes the container
payments-web
Done. Now run ./scripts/drift-check.sh

$ ./scripts/drift-check.sh
# Config drift report

Checked: 2026-11-04 13:50

**Drift found:** 1 managed resource(s), 31 unmanaged.

## docker_container.web

Resource is **missing**: it was deleted outside the code.

[31 unmanaged rows withheld]

- \`docker_container.web\`: create

$ terraform apply -auto-approve
docker_container.web: Refreshing state... [id=5f1f216f…]
...
Plan: 1 to add, 0 to change, 0 to destroy.
docker_container.web: Creating...
docker_container.web: Creation complete after 1s [id=41a9c596…]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.`,
    shows: 'The deleted container reported missing and recreated from code.',
    proves: 'The Scenario 3 result is reproducible: same detection and recovery as the first run on 3 November.',
    learn: 'A clean deletion is the easiest drift to recover: nothing holds the name.',
  },
]
