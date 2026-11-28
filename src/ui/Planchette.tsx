interface Props {
  x: number
  y: number
  moving: boolean
}

/** Heart-shaped planchette whose lens centre sits exactly on (x, y). */
export function Planchette({ x, y, moving }: Props) {
  return (
    <g className={`planchette${moving ? ' is-moving' : ''}`} transform={`translate(${x} ${y})`} aria-hidden="true">
      <circle r="78" className="planchette__aura" />
      <path
        className="planchette__body"
        d="M 0 -58 C 52 -58 92 -10 78 40 C 66 82 26 100 0 112 C -26 100 -66 82 -78 40 C -92 -10 -52 -58 0 -58 Z"
        transform="translate(0 22)"
      />
      <circle r="30" className="planchette__lens" />
      <circle cx="-34" cy="96" r="5" fill="var(--gold)" />
      <circle cx="34" cy="96" r="5" fill="var(--gold)" />
    </g>
  )
}
