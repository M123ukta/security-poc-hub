# Security POC Hub

**Explore the Attack. Understand the Detection. Learn the Recovery.**

An interactive cybersecurity learning site documenting security proof-of-concepts and industry security practices.

| Case | What it demonstrates | Evidence status on this website |
|---|---|---|
| 01 · Honeytoken Detection | A decoy AWS key beside a demo Flask payment app; detection, alert and investigation | Verified local POC evidence |
| 02 · Configuration Drift | Terraform + Docker drift detection across local scenarios, including a recovery requiring manual intervention | Demonstrated locally |
| 03 · Static Application Security Testing | SAST concepts, an educational vulnerable/safer code comparison, and Semgrep JSON report import | Interactive learning case; no live scan from GitHub Pages |
| 04 · Container Image Vulnerability Scanning | Container image concepts, a layer walkthrough, and Trivy JSON report import | Interactive learning case; no live scan from GitHub Pages |

Every case distinguishes verified evidence, imported reports, simulations, conceptual explanations and pending integrations. Sample findings are explicitly labelled as illustrative. Imported reports are parsed locally in the browser and are not uploaded to a server.

## Tech stack

React · TypeScript · Vite · Tailwind CSS · React Router (HashRouter) · Lucide icons · GitHub Pages

## Run locally (Windows PowerShell)

```powershell
npm install
npm run dev      # http://localhost:5173/security-poc-hub/
npm run lint     # code checks
npm run build    # production build into dist/
```

## Project structure

```text
src/
  components/   reusable UI: diagrams, timelines, simulators, quiz, code viewer
  data/         case summaries and page content
  pages/        one file per route (Honeytoken, Config Drift, SAST, Trivy)
  context/      Learning / Engineer mode
public/evidence  redacted evidence images
```

## Scanner report import

The SAST case accepts a Semgrep JSON report generated locally, for example:

```bash
semgrep scan --config auto --json --output semgrep.json .
```

The container scanning case accepts a Trivy JSON report generated locally, for example:

```bash
trivy image --format json --output trivy-report.json YOUR_IMAGE:TAG
```

The website is a static GitHub Pages application. It does not execute Semgrep, Docker or Trivy commands on the hosting server. Generate reports in an authorized local or CI environment, review them for sensitive paths or metadata, and then import the JSON file into the relevant case page. Imported files are read in the browser and are not transmitted by this site.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which lints, builds and publishes `dist/` to GitHub Pages. `base` in `vite.config.ts` must match the repository name (`/security-poc-hub/`). HashRouter (`/#/page`) avoids 404s on page refresh, because GitHub Pages only serves static files.

## Publishing rules

Never commit secrets, decoy credential values, IP addresses, account IDs, local paths, database contents, or details of unrelated systems. Redact evidence and scanner reports before publishing.
