import { useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'

export type Lang = 'python' | 'html' | 'powershell' | 'bash' | 'hcl' | 'text'

// Tiny highlighter: comments, strings, keywords, decorators. Enough for short excerpts
// without pulling in a large syntax-highlighting library.
const TOKEN =
  /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(def|return|if|not|raise|import|from|try|except|or|and|as|in|for|None|True|False|resource|provider|terraform)\b|(@[\w.]+|\$[\w:]+)/g

function highlight(line: string, lang: Lang): ReactNode {
  if (lang === 'text') return line
  const out: ReactNode[] = []
  let last = 0
  let key = 0
  for (const m of line.matchAll(TOKEN)) {
    const start = m.index ?? 0
    if (start > last) out.push(line.slice(last, start))
    const cls = m[1]
      ? 'text-slate-500 italic'
      : m[2]
        ? 'text-teal'
        : m[3]
          ? 'text-violet-300'
          : 'text-amber'
    out.push(
      <span key={key++} className={cls}>
        {m[0]}
      </span>,
    )
    last = start + m[0].length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

export default function CodeBlock({
  file,
  code,
  lang = 'text',
  startLine,
}: {
  file?: string
  code: string
  lang?: Lang
  /** First line number of the excerpt in the real file. Omit to hide line numbers. */
  startLine?: number
}) {
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n$/, '').split('\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable: ignore */
    }
  }

  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-[#080D17]">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="truncate font-mono text-[11px] text-slate-400">
          {file ?? lang}
          {startLine !== undefined && (
            <span className="text-slate-600">
              {' '}
              · lines {startLine}–{startLine + lines.length - 1}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px] text-slate-400 hover:bg-panel hover:text-slate-100"
        >
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre tabIndex={0} className="overflow-x-auto py-3 font-mono text-[12.5px] leading-6">
        <code>
          {lines.map((l, i) => (
            <div key={i} className="flex">
              {startLine !== undefined && (
                <span aria-hidden="true" className="w-12 shrink-0 select-none pr-4 text-right text-slate-600">
                  {startLine + i}
                </span>
              )}
              <span className={`whitespace-pre pr-4 text-slate-200 ${startLine === undefined ? 'pl-4' : ''}`}>
                {highlight(l, lang)}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </figure>
  )
}
