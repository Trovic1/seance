import { useState, type FormEvent } from 'react'
import type { LogEvent, OracleAnswer, Spirit } from '../domain/types'
import './medium.css'

interface Props {
  answer: OracleAnswer | null
  question: string
  revealed: string
  done: boolean
  busy: boolean
  spirits: Spirit[]
  events: LogEvent[]
  draft: string
  onDraft(v: string): void
  onAsk(q: string): void
  onSkip(): void
}

const SUGGESTIONS = [
  'Which spirit is the worst?',
  'How many spirits haunt us?',
  'When did the cart break?',
  'Is the payments pool still failing?',
  'Goodbye',
]

export function Medium({ answer, question, revealed, done, busy, spirits, events, draft, onDraft, onAsk, onSkip }: Props) {
  const [openLine, setOpenLine] = useState<number | null>(null)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (draft.trim()) onAsk(draft.trim())
  }

  return (
    <section className="medium panel" aria-labelledby="medium-title">
      <h2 id="medium-title" className="eyebrow">THE MEDIUM</h2>

      <form className="medium__ask" onSubmit={submit}>
        <label htmlFor="question" className="sr-only">Ask the spirits a question</label>
        <input
          id="question"
          className="medium__input"
          placeholder="Ask the spirits…"
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          autoComplete="off"
        />
        <button className="btn btn--primary" disabled={busy || !draft.trim()}>Ask</button>
      </form>
      <div className="medium__chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="chip" onClick={() => onAsk(s)} disabled={busy}>{s}</button>
        ))}
      </div>

      <div className="medium__reading">
        {question && <p className="medium__question">“{question}”</p>}
        <p className="medium__spelled" aria-live="polite" aria-atomic="true">
          {revealed || (answer ? '' : '· · ·')}
          {!done && <span className="medium__cursor" aria-hidden="true" />}
        </p>
        {answer && !done && (
          <button type="button" className="btn btn--ghost" onClick={onSkip}>Reveal now <span className="mono">(Esc)</span></button>
        )}
        {answer && done && (
          <div className="medium__explanation" aria-live="polite">
            <p>{answer.explanation}</p>
            {answer.citations.length > 0 && (
              <ul className="medium__citations" aria-label="Evidence">
                {answer.citations.map((c, i) => {
                  if (c.kind === 'spirit') {
                    const s = spirits.find((x) => x.id === c.id)
                    return <li key={i} className="cite cite--spirit">Spirit {c.id}{s ? ` · ${s.name}` : ''}</li>
                  }
                  if (c.kind === 'line') {
                    const ev = events.find((e) => e.lineNo === c.lineNo)
                    const open = openLine === c.lineNo
                    return (
                      <li key={i}>
                        <button type="button" className="cite cite--line" aria-expanded={open} onClick={() => setOpenLine(open ? null : c.lineNo)}>
                          line {c.lineNo}
                        </button>
                        {open && ev && <pre className="mono medium__raw">{ev.raw}</pre>}
                      </li>
                    )
                  }
                  return <li key={i} className="cite mono">{c.sha.slice(0, 7)}</li>
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
