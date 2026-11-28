import type { ReactNode } from 'react'
import { GLYPHS, VIEWBOX } from '../domain/board'
import './board.css'

interface Props {
  activeToken: string | null
  children?: ReactNode
}

const FONT: Record<string, number> = { letter: 46, digit: 38, word: 40, rest: 0 }

function Sun() {
  return (
    <g transform="translate(70 100)" className="board__ornament">
      <circle r="22" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="0" y1="-30" x2="0" y2="-40" transform={`rotate(${i * 30})`} />
      ))}
    </g>
  )
}

function Moon() {
  return (
    <g transform="translate(930 100)" className="board__ornament">
      <path d="M 8 -26 A 26 26 0 1 0 8 26 A 20 20 0 1 1 8 -26 Z" />
    </g>
  )
}

export function Board({ activeToken, children }: Props) {
  return (
    <svg
      className="board"
      viewBox={`0 0 ${VIEWBOX.width} ${VIEWBOX.height}`}
      role="img"
      aria-label="Spirit board. The transcript beside it reads out every answer."
    >
      <defs>
        <radialGradient id="wood" cx="50%" cy="45%" r="70%">
          <stop offset="0%" stopColor="var(--wood-600)" />
          <stop offset="70%" stopColor="var(--wood-700)" />
          <stop offset="100%" stopColor="var(--wood-900)" />
        </radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x="6" y="6" width={VIEWBOX.width - 12} height={VIEWBOX.height - 12} rx="48" fill="url(#wood)" className="board__frame" />
      <rect x="22" y="22" width={VIEWBOX.width - 44} height={VIEWBOX.height - 44} rx="36" className="board__inlay" />
      <Sun />
      <Moon />
      <text x="500" y="70" className="board__title">SÉANCE</text>
      {GLYPHS.filter((g) => g.kind !== 'rest').map((g) => (
        <text
          key={g.token}
          x={g.x}
          y={g.y}
          fontSize={FONT[g.kind]}
          transform={g.rotate ? `rotate(${g.rotate} ${g.x} ${g.y})` : undefined}
          className={`board__glyph board__glyph--${g.kind}${activeToken === g.token ? ' is-active' : ''}`}
          filter={activeToken === g.token ? 'url(#glow)' : undefined}
        >
          {g.token}
        </text>
      ))}
      <line x1="200" y1="522" x2="800" y2="522" className="board__rule" />
      {children}
    </svg>
  )
}
