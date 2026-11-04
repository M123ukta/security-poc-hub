import { Link } from 'react-router'
import { InfoCard, SectionHeading } from '../components/ui/Section'

export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <SectionHeading
        level={1}
        kicker="About"
        title="Why this lab exists"
        intro="Security POC Hub is the presentation layer for a series of hands-on cybersecurity proofs-of-concept. It shows not only what was built, but how, why, what went wrong and what was learned."
      />

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <InfoCard title="Who it is for">
          Supervisors and security teams reviewing the work, developers who want to reproduce it, and students meeting these
          ideas for the first time. Learning mode keeps explanations plain; Engineer mode adds code and internals.
        </InfoCard>
        <InfoCard title="How the content was produced">
          Each case file is based on an audit of the real project files: source code, configuration, scripts, state files
          and reports. Anything not backed by those files is labelled Reported, Conceptual, Pending or Future.
        </InfoCard>
        <InfoCard title="Independent by design">
          This website is a separate project. It does not contain, modify or depend on the POC implementations, and it
          never sends requests to them. All interactive features run in your browser.
        </InfoCard>
        <InfoCard title="How it is built">
          React, TypeScript, Vite and Tailwind CSS, hosted as a static site on GitHub Pages. No backend, database, accounts
          or tracking.
        </InfoCard>
      </div>

      <div className="mt-10 rounded-xl border border-line p-6">
        <h2 className="font-display text-lg font-semibold text-slate-100">Content status</h2>
        <ul className="mt-3 space-y-1.5 text-sm text-slate-400">
          <li>Implementation audit: 3–4 November 2026.</li>
          <li>Evidence added 4 November 2026: redacted Canarytokens alert and trigger count, and terminal transcripts for all three drift scenarios.</li>
          <li>
            Read the <Link to="/responsible-use" className="text-signal underline underline-offset-2">responsible use</Link> page for what is
            real, simulated or future.
          </li>
        </ul>
      </div>
    </div>
  )
}
