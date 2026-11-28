import { useState, type ChangeEvent } from 'react'
import './summon.css'

interface Props {
  onSummon(text: string, title: string): void
  onSample(): void
}

export function Summon({ onSummon, onSample }: Props) {
  const [text, setText] = useState('')

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) onSummon(await f.text(), f.name)
  }

  return (
    <section className="summon panel" aria-labelledby="summon-title">
      <h2 id="summon-title" className="eyebrow">SUMMON AN INCIDENT</h2>
      <p className="summon__lede">
        Lay your logs upon the board. The spirits within them (every recurring error) will
        reveal themselves, and you may question them.
      </p>
      <label htmlFor="logs" className="sr-only">Paste logs</label>
      <textarea
        id="logs"
        className="summon__text mono"
        placeholder={'2026-10-31T02:14:03Z ERROR [payments] TimeoutError: pool exhausted…\n{"level":"error","msg":"…"}'}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
      />
      <div className="summon__actions">
        <button className="btn btn--primary" disabled={!text.trim()} onClick={() => onSummon(text, 'Your incident')}>
          Begin the séance
        </button>
        <label className="btn btn--ghost summon__file">
          Open a log file
          <input type="file" accept=".log,.txt,.json,.ndjson,text/plain" onChange={onFile} className="sr-only" />
        </label>
        <button className="btn" onClick={onSample}>Summon the sample haunting</button>
      </div>
      <p className="summon__note">Your logs never leave this browser with the offline oracle.</p>
    </section>
  )
}
