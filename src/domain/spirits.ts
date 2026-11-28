import { spiritName } from './names'
import type { LogEvent, Spirit, Temperament } from './types'

const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi
const IP_RE = /\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/g
const HEX_PREFIX_RE = /\b0x[0-9a-f]+\b/gi
const HEX_ID_RE = /\b(?=[0-9a-f]*[a-f])(?=[0-9a-f]*\d)[0-9a-f]{8,}\b/gi
/** Double-quoted values are usually data; single-quoted ones are usually identifiers worth keeping. */
const QUOTED_RE = /"[^"]*"/g
/** One placeholder for every variable token, so a number and a hex id in the same slot still match. */
export const VAR = '<*>'
const NUMBER_RE = /\d+(?:\.\d+)?/g

/** Replace the variable parts of a message so recurring errors share one signature. */
export function normalizeSignature(message: string): string {
  return message
    .replace(UUID_RE, VAR)
    .replace(IP_RE, VAR)
    .replace(HEX_PREFIX_RE, VAR)
    .replace(HEX_ID_RE, VAR)
    .replace(QUOTED_RE, VAR)
    .replace(NUMBER_RE, VAR)
    .replace(/\s+/g, ' ')
    .trim()
}

export function isHaunting(e: LogEvent): boolean {
  return e.level === 'error' || e.level === 'fatal'
}

export function temperamentOf(count: number, hasFatal: boolean): Temperament {
  if (hasFatal || count >= 100) return 'wrathful'
  if (count >= 10) return 'vengeful'
  return 'restless'
}

const MAX_SAMPLES = 5

/** Group ERROR/FATAL events into spirits, ranked by count (id 1 = most frequent). */
export function summonSpirits(events: LogEvent[]): Spirit[] {
  const groups = new Map<string, LogEvent[]>()
  for (const e of events) {
    if (!isHaunting(e)) continue
    const sig = normalizeSignature(e.message)
    const g = groups.get(sig)
    if (g) g.push(e)
    else groups.set(sig, [e])
  }
  const spirits = [...groups.entries()].map(([signature, evs]) => {
    const times = evs.map((e) => e.ts).filter((t): t is number => t !== null)
    return {
      id: 0,
      signature,
      name: spiritName(signature),
      temperament: temperamentOf(evs.length, evs.some((e) => e.level === 'fatal')),
      count: evs.length,
      firstSeen: times.length ? Math.min(...times) : null,
      lastSeen: times.length ? Math.max(...times) : null,
      services: [...new Set(evs.map((e) => e.service).filter((s): s is string => !!s))],
      samples: evs.slice(0, MAX_SAMPLES),
    }
  })
  spirits.sort(
    (a, b) => b.count - a.count || (a.firstSeen ?? Infinity) - (b.firstSeen ?? Infinity) || a.signature.localeCompare(b.signature),
  )
  return spirits.map((s, i) => ({ ...s, id: i + 1 }))
}
