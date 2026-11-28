import type { Spirit } from '../domain/types'
import './spirits.css'

interface Props {
  spirits: Spirit[]
  onSelect(s: Spirit): void
}

const time = (ts: number | null) => (ts === null ? '—' : new Date(ts).toISOString().slice(11, 16))

export function SpiritList({ spirits, onSelect }: Props) {
  if (spirits.length === 0) return null
  const max = spirits[0].count
  return (
    <section className="spirits" aria-labelledby="spirits-title">
      <h2 id="spirits-title" className="eyebrow">THE SPIRITS PRESENT ({spirits.length})</h2>
      <ol className="spirits__list">
        {spirits.map((s) => (
          <li key={s.id}>
            <button type="button" className={`spirit spirit--${s.temperament}`} onClick={() => onSelect(s)}>
              <span className="spirit__id" aria-hidden="true">{s.id}</span>
              <span className="spirit__main">
                <span className="spirit__name">{s.name}</span>
                <span className="spirit__meta">
                  <span className="spirit__badge">{s.temperament}</span>
                  {s.count} sightings · {time(s.firstSeen)}–{time(s.lastSeen)} UTC
                  {s.services.length > 0 && <> · {s.services.join(', ')}</>}
                </span>
                <span className="spirit__sig mono">{s.signature}</span>
                <span className="spirit__bar" style={{ width: `${(s.count / max) * 100}%` }} aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
