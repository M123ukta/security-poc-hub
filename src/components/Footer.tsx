export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:justify-between">
        <p>Security POC Hub — educational demonstrations in isolated lab environments.</p>
        <p className="font-mono text-xs">Interactive simulations never touch real infrastructure.</p>
      </div>
    </footer>
  )
}