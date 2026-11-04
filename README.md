# Security POC Hub

**Explore the Attack. Understand the Detection. Learn the Recovery.**

An interactive, static learning site that documents two cybersecurity proof-of-concepts:

| Case | What it demonstrates |
|---|---|
| 01 · Honeytoken Detection | A decoy AWS key (Canarytoken) beside a demo Flask payment app; detection, alert and investigation |
| 02 · Configuration Drift | Terraform + Docker drift detection across three real scenarios, including a recovery that needed manual intervention |

Every claim on the site carries an evidence label: **Verified**, **Reported**, **Simulation**, **Conceptual**, **Pending** or **Future**. All interactive simulations run in the browser and never touch real infrastructure.

This repository contains **only the website**. The POC implementations live in separate, private repositories and are not included or modified here.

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

```
src/
  components/   reusable UI: diagrams, timelines, simulators, quiz, code viewer
  data/         all page content (kept separate from layout)
  pages/        one file per route
  context/      Learning / Engineer mode
public/evidence redacted evidence images
```

To add a new case file: add its content to `src/data/`, a page in `src/pages/`, a route in `src/App.tsx` and a summary entry in `src/data/pocs.ts`.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which lints, builds and publishes `dist/` to GitHub Pages.
`base` in `vite.config.ts` must match the repository name (`/security-poc-hub/`). HashRouter (`/#/page`) avoids 404s on page refresh, because GitHub Pages only serves static files.

## Publishing rules

Never commit secrets, decoy credential values, IP addresses, account IDs, local paths, database contents, or details of unrelated systems. Evidence images are redacted before they are added.
