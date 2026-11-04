import { useState } from 'react'
import { CircleCheck, CircleX, RotateCcw } from 'lucide-react'

export interface QuizQuestion {
  q: string
  options: string[]
  answer: number
  explain: string
}

export default function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const answered = picked.filter((p) => p !== null).length
  const score = picked.filter((p, i) => p === questions[i].answer).length

  function pick(qi: number, oi: number) {
    setPicked((prev) => prev.map((p, i) => (i === qi ? oi : p)))
  }

  return (
    <div className="space-y-4">
      {questions.map((q, qi) => {
        const choice = picked[qi]
        const done = choice !== null
        return (
          <fieldset key={qi} className="rounded-xl border border-line bg-panel p-5">
            <legend className="sr-only">Question {qi + 1}</legend>
            <p className="font-medium text-slate-100">
              <span className="mr-2 font-mono text-xs text-slate-500">Q{qi + 1}</span>
              {q.q}
            </p>
            <div className="mt-3 grid gap-2">
              {q.options.map((o, oi) => {
                const isAnswer = oi === q.answer
                const isChoice = oi === choice
                let cls = 'border-line text-slate-300 hover:border-slate-500'
                if (done && isAnswer) cls = 'border-teal/60 bg-teal/10 text-teal'
                else if (done && isChoice) cls = 'border-alert/60 bg-alert/10 text-alert'
                else if (done) cls = 'border-line text-slate-500'
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={done}
                    onClick={() => pick(qi, oi)}
                    className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left text-sm transition-colors disabled:cursor-default ${cls}`}
                  >
                    {o}
                    {done && isAnswer && <CircleCheck size={16} aria-label="Correct answer" />}
                    {done && isChoice && !isAnswer && <CircleX size={16} aria-label="Your answer" />}
                  </button>
                )
              })}
            </div>
            {done && (
              <p className="mt-3 text-sm leading-relaxed text-slate-400" aria-live="polite">
                <span className={choice === q.answer ? 'text-teal' : 'text-amber'}>
                  {choice === q.answer ? 'Correct. ' : 'Not quite. '}
                </span>
                {q.explain}
              </p>
            )}
          </fieldset>
        )
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
        <p className="text-sm text-slate-300">
          {answered < questions.length
            ? `${answered} of ${questions.length} answered`
            : `You scored ${score} / ${questions.length}.`}
        </p>
        <button
          type="button"
          onClick={() => setPicked(questions.map(() => null))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-slate-300 hover:text-slate-100"
        >
          <RotateCcw size={14} aria-hidden="true" /> Try again
        </button>
      </div>
    </div>
  )
}
