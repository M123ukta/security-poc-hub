import { useState } from 'react'
import type { FormEvent } from 'react'
import StatusBadge from '../StatusBadge'

interface Result {
  ok: boolean
  status: string
  message: string
  rule: string
}

// Mirrors the rules in app.py lines 125–145, in the same order.
// Simplification: exotic Decimal syntax (e.g. digit-group underscores) is not modelled.
function validate(recipientRaw: string, amountRaw: string): Result {
  const recipient = recipientRaw.trim()
  const raw = amountRaw.trim()

  if (!recipient || recipient.length > 80) {
    return { ok: false, status: '302 → /', message: 'Enter a valid recipient name.', rule: 'Recipient must be 1–80 characters (line 125).' }
  }

  const invalid: Result = {
    ok: false,
    status: '302 → /',
    message: 'Enter a valid payment amount.',
    rule: 'Not a finite decimal number (lines 130–133, 143).',
  }
  if (/^[+-]?(inf|infinity|s?nan)$/i.test(raw)) return invalid
  const m = /^[+-]?(\d+)?(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(raw)
  if (!m || (!m[1] && !m[2])) return invalid

  const value = Number(raw)
  if (value <= 0 || value > 100000) {
    return {
      ok: false,
      status: '302 → /',
      message: 'Amount must be between ₹1 and ₹100,000.',
      rule: 'Amount must be > 0 and ≤ 100,000 (line 135).',
    }
  }

  const exponent = (m[3] ? parseInt(m[3], 10) : 0) - (m[2]?.length ?? 0)
  if (exponent < -2) {
    return {
      ok: false,
      status: '302 → /',
      message: 'Maximum two decimal places are allowed.',
      rule: 'Decimal exponent must be ≥ -2 (line 139).',
    }
  }

  const bytes = crypto.getRandomValues(new Uint8Array(5))
  const id = 'DP-' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
  return {
    ok: true,
    status: '302 → /',
    message: `Demo payment recorded! Transaction ID: ${id}`,
    rule: `Stored as ${value.toFixed(2)} with status SIMULATED_SUCCESS (lines 151–160). ID is randomly generated here.`,
  }
}

const presets = [
  { label: '₹500', amount: '500' },
  { label: '₹1,000', amount: '1000' },
  { label: 'Zero', amount: '0' },
  { label: 'Negative', amount: '-50' },
  { label: 'Too large', amount: '250000' },
  { label: '3 decimals', amount: '10.999' },
  { label: 'Not a number', amount: 'abc' },
  { label: '₹0.50 (edge case)', amount: '0.50' },
]

export default function ValidationLab() {
  const [recipient, setRecipient] = useState('Asha')
  const [amount, setAmount] = useState('500')
  const [result, setResult] = useState<Result | null>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    setResult(validate(recipient, amount))
  }

  function tryGet() {
    setResult({
      ok: false,
      status: '405 Method Not Allowed',
      message: 'GET /payments is rejected. The route only accepts POST.',
      rule: '@app.route("/payments", methods=["POST"]) (line 114).',
    })
  }

  const input =
    'mt-1 w-full rounded-lg border border-line bg-void px-3 py-2 font-mono text-sm text-slate-100 outline-none focus:border-signal'

  return (
    <div className="rounded-xl border border-line bg-panel p-6">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge kind="simulation" />
        <p className="text-xs text-slate-500">
          Runs entirely in your browser using the same rules as app.py. Nothing is sent to any server.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Test presets">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setAmount(p.amount)
              setResult(validate(recipient, p.amount))
            }}
            className="rounded-md border border-line px-2.5 py-1 font-mono text-xs text-slate-300 hover:border-signal/50 hover:text-signal"
          >
            {p.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block text-sm text-slate-400">
          Recipient name
          <input className={input} value={recipient} onChange={(e) => setRecipient(e.target.value)} />
        </label>
        <label className="block text-sm text-slate-400">
          Amount (₹)
          <input className={input} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="rounded-lg bg-signal px-4 py-2 text-sm font-semibold text-void hover:bg-cyan-300">
            POST /payments
          </button>
          <button
            type="button"
            onClick={tryGet}
            className="rounded-lg border border-line px-4 py-2 text-sm text-slate-300 hover:text-slate-100"
          >
            GET
          </button>
        </div>
      </form>

      <div className="mt-5 min-h-24 rounded-lg border border-line bg-void p-4 font-mono text-sm" aria-live="polite">
        {result ? (
          <>
            <p className={result.ok ? 'text-teal' : 'text-alert'}>
              {result.ok ? '✓ ACCEPTED' : '✗ REJECTED'} <span className="text-slate-500">· {result.status}</span>
            </p>
            <p className="mt-2 text-slate-200">{result.message}</p>
            <p className="mt-2 text-xs text-slate-500">{result.rule}</p>
          </>
        ) : (
          <p className="text-slate-500">Pick a preset or submit the form to see how DemoPay responds.</p>
        )}
      </div>
    </div>
  )
}
