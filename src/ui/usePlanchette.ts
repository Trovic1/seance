import { useEffect, useRef, useState } from 'react'
import { REST_GLYPH, type Glyph } from '../domain/board'

export interface PlanchetteState {
  x: number
  y: number
  /** number of glyphs reached so far */
  reached: number
  moving: boolean
  done: boolean
}

const GLIDE = 560
const DWELL = 260
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** A curved hop from a to b; a hop to the same glyph makes a small loop so double letters read. */
function point(a: Glyph, b: Glyph, t: number) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const dist = Math.hypot(dx, dy)
  const [cx, cy] =
    dist < 1 ? [a.x + 70, a.y - 70] : [(a.x + b.x) / 2 - dy * 0.15, (a.y + b.y) / 2 + dx * 0.15]
  const u = 1 - t
  return { x: u * u * a.x + 2 * u * t * cx + t * t * b.x, y: u * u * a.y + 2 * u * t * cy + t * t * b.y }
}

/**
 * Drive the planchette over `path`. A new `runId` restarts the run; `skip` jumps to the end.
 */
export function usePlanchette(path: Glyph[], runId: number, skip: boolean): PlanchetteState {
  const [state, setState] = useState<PlanchetteState>({ x: REST_GLYPH.x, y: REST_GLYPH.y, reached: 0, moving: false, done: true })
  const from = useRef<Glyph>(REST_GLYPH)

  useEffect(() => {
    if (path.length === 0) return
    const last = path[path.length - 1]
    if (skip) {
      from.current = last
      setState({ x: last.x, y: last.y, reached: path.length, moving: false, done: true })
      return
    }
    const reduced = prefersReducedMotion()
    const glide = reduced ? 0 : GLIDE
    const dwell = reduced ? 600 : DWELL
    const step = glide + dwell
    const origin = from.current
    let raf = 0
    const start = performance.now()

    const tick = (now: number) => {
      // rAF timestamps are frame-start times and can precede `start`
      const elapsed = Math.max(0, now - start)
      const i = Math.min(Math.floor(elapsed / step), path.length)
      if (i >= path.length) {
        from.current = last
        setState({ x: last.x, y: last.y, reached: path.length, moving: false, done: true })
        return
      }
      const a = i === 0 ? origin : path[i - 1]
      const b = path[i]
      const local = elapsed - i * step
      const t = glide === 0 ? 1 : Math.min(local / glide, 1)
      const p = point(a, b, ease(t))
      setState({ ...p, reached: t >= 1 ? i + 1 : i, moving: t < 1, done: false })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId, skip])

  return state
}
