import { useCallback, useEffect, useMemo, useState } from 'react'
import { spellPath, tokenize, type Glyph } from './domain/board'
import { parseLogs } from './domain/logParser'
import { LocalOracle, type Oracle } from './domain/oracle'
import { summonSpirits } from './domain/spirits'
import type { OracleAnswer, Seance } from './domain/types'
import { SAMPLE_LOGS, SAMPLE_TITLE } from './data/sample'
import { Board } from './ui/Board'
import { Medium } from './ui/Medium'
import { Planchette } from './ui/Planchette'
import { SpiritList } from './ui/SpiritList'
import { Summon } from './ui/Summon'
import { usePlanchette } from './ui/usePlanchette'

const oracle: Oracle = new LocalOracle()

export function App() {
  const [seance, setSeance] = useState<Seance | null>(null)
  const [title, setTitle] = useState('')
  const [question, setQuestion] = useState('')
  const [draft, setDraft] = useState('')
  const [answer, setAnswer] = useState<OracleAnswer | null>(null)
  const [path, setPath] = useState<Glyph[]>([])
  const [runId, setRunId] = useState(0)
  const [skip, setSkip] = useState(false)

  const p = usePlanchette(path, runId, skip)
  const tokens = useMemo(() => (answer ? tokenize(answer.spelled) : []), [answer])
  const revealed = tokens.slice(0, p.reached).join('')
  const done = !answer || (p.done && p.reached >= tokens.length)
  const activeToken = !p.moving && p.reached > 0 ? path[p.reached - 1]?.token ?? null : null

  const summon = useCallback((text: string, name: string) => {
    const events = parseLogs(text)
    setSeance({ events, spirits: summonSpirits(events), commits: [] })
    setTitle(name)
    setAnswer(null)
    setQuestion('')
    setPath([])
  }, [])

  const ask = useCallback(async (q: string) => {
    if (!seance) return
    const a = await oracle.ask(q, seance)
    setQuestion(q)
    setDraft('')
    setAnswer(a)
    setPath(spellPath(a.spelled))
    setSkip(false)
    setRunId((n) => n + 1)
  }, [seance])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSkip(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // GOODBYE ends the séance once it has been spelled.
  useEffect(() => {
    if (answer?.spelled !== 'GOODBYE' || !done) return
    const t = setTimeout(() => setSeance(null), 2200)
    return () => clearTimeout(t)
  }, [answer, done])

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1 className="app__title">SÉANCE</h1>
          <p className="app__subtitle">
            {seance ? `Now communing with: ${title}` : 'Ask the dead what broke production.'}
          </p>
        </div>
        {seance && (
          <button className="btn btn--ghost" onClick={() => setSeance(null)}>End the séance</button>
        )}
      </header>

      {!seance ? (
        <Summon onSummon={summon} onSample={() => summon(SAMPLE_LOGS, SAMPLE_TITLE)} />
      ) : (
        <main>
          <div className="seance">
            <Board activeToken={activeToken}>
              <Planchette x={p.x} y={p.y} moving={p.moving} />
            </Board>
            <div>
              <Medium
                answer={answer}
                question={question}
                revealed={revealed}
                done={done}
                busy={!done}
                spirits={seance.spirits}
                events={seance.events}
                draft={draft}
                onDraft={setDraft}
                onAsk={ask}
                onSkip={() => setSkip(true)}
              />
            </div>
          </div>
          <SpiritList
            spirits={seance.spirits}
            onSelect={(s) => {
              setDraft(`When did spirit ${s.id} first appear?`)
              document.getElementById('question')?.focus()
            }}
          />
        </main>
      )}
    </div>
  )
}
