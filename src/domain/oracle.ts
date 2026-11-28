import { sanitize } from './board'
import { isHaunting } from './spirits'
import type { Citation, OracleAnswer, Seance, Spirit } from './types'

export interface Oracle {
  readonly name: string
  ask(question: string, seance: Seance): Promise<OracleAnswer>
}

const STOPWORDS = new Set([
  'the', 'this', 'that', 'what', 'which', 'when', 'where', 'why', 'who', 'how', 'many',
  'much', 'spirit', 'spirits', 'error', 'errors', 'there', 'their', 'with', 'from', 'have',
  'does', 'did', 'was', 'were', 'are', 'still', 'worst', 'most', 'haunting', 'board', 'tell',
  'about', 'been', 'any', 'caused', 'cause', 'causing', 'break', 'broke',
])

export function keywords(question: string): string[] {
  return question
    .toLowerCase()
    .split(/[^a-z0-9_]+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
}

function spiritNumber(question: string): number | null {
  const m = question.match(/(?:spirit|#)\s*(\d+)/i)
  return m ? Number(m[1]) : null
}

/** Most relevant spirit: explicit "spirit N", then keyword hits, then most frequent. */
export function relevantSpirit(question: string, spirits: Spirit[]): { spirit: Spirit; matched: boolean } | null {
  if (spirits.length === 0) return null
  const n = spiritNumber(question)
  const byId = n !== null ? spirits.find((s) => s.id === n) : undefined
  if (byId) return { spirit: byId, matched: true }
  const words = keywords(question)
  let best: Spirit | null = null
  let bestScore = 0
  for (const s of spirits) {
    const hay = `${s.signature} ${s.services.join(' ')} ${s.name}`.toLowerCase()
    const score = words.filter((w) => hay.includes(w)).length
    if (score > bestScore) {
      best = s
      bestScore = score
    }
  }
  return best ? { spirit: best, matched: true } : { spirit: spirits[0], matched: false }
}

function fmtTime(ts: number | null): string {
  if (ts === null) return 'an unknown hour'
  return new Date(ts).toISOString().slice(11, 16) + ' UTC'
}

function describe(s: Spirit): string {
  const svc = s.services.length ? ` in ${s.services.join(', ')}` : ''
  return `Spirit ${s.id}, ${s.name}, is ${s.temperament}: it appeared ${s.count} time${s.count === 1 ? '' : 's'}${svc}, first at ${fmtTime(s.firstSeen)} and last at ${fmtTime(s.lastSeen)}. Its words: “${s.signature}”.`
}

function cite(s: Spirit): Citation[] {
  return [{ kind: 'spirit', id: s.id }, ...s.samples.slice(0, 2).map((e) => ({ kind: 'line' as const, lineNo: e.lineNo }))]
}

function answer(spelled: string, explanation: string, citations: Citation[] = []): OracleAnswer {
  return { spelled: sanitize(spelled) || 'NO', explanation, citations }
}

const YES_NO_RE = /^(is|are|did|was|were|does|do|has|have|can|will|should|could)\b/i

/** Heuristic oracle that runs entirely in the browser. */
export class LocalOracle implements Oracle {
  readonly name = 'local'

  async ask(question: string, seance: Seance): Promise<OracleAnswer> {
    return localAnswer(question, seance)
  }
}

export function localAnswer(question: string, seance: Seance): OracleAnswer {
  const q = question.trim()
  const { spirits, events } = seance

  if (/\b(good\s?bye|farewell|bye)\b/i.test(q)) {
    return answer('GOODBYE', 'The séance is ended. The spirits return to the dark.')
  }
  if (spirits.length === 0) {
    return answer('NO', events.length
      ? `I read ${events.length} lines, but no errors or fatal events: no spirits linger here.`
      : 'No spirits have been summoned. Paste your logs or summon the sample haunting.')
  }

  const rel = relevantSpirit(q, spirits)!
  const s = rel.spirit

  if (/\bhow many\b/i.test(q)) {
    if (spiritNumber(q) !== null || rel.matched) {
      return answer(String(s.count), describe(s), cite(s))
    }
    if (/\b(errors?|lines?|times?|events?)\b/i.test(q) && !/\bspirits?\b/i.test(q)) {
      const n = events.filter(isHaunting).length
      return answer(String(n), `${n} error and fatal lines across ${spirits.length} spirits.`,
        spirits.slice(0, 3).map((x) => ({ kind: 'spirit' as const, id: x.id })))
    }
    return answer(String(spirits.length), `${spirits.length} spirits haunt this incident. The loudest: ${describe(spirits[0])}`,
      spirits.slice(0, 3).map((x) => ({ kind: 'spirit' as const, id: x.id })))
  }

  if (/^when\b/i.test(q) || /\bwhat time\b/i.test(q)) {
    const t = s.firstSeen === null ? 'NO' : new Date(s.firstSeen).toISOString().slice(11, 16).replace(':', '')
    return answer(t, describe(s), cite(s))
  }

  if (YES_NO_RE.test(q)) {
    if (/\b(still|ongoing|active|now)\b/i.test(q)) {
      const end = Math.max(...events.map((e) => e.ts ?? -Infinity))
      const start = Math.min(...events.map((e) => e.ts ?? Infinity))
      const recent = s.lastSeen !== null && Number.isFinite(end) && end - s.lastSeen <= (end - start) * 0.1
      return answer(recent ? 'YES' : 'NO',
        `${recent ? 'It still stirs' : 'It has gone quiet'}. ${describe(s)}`, cite(s))
    }
    return answer(rel.matched ? 'YES' : 'NO',
      rel.matched ? describe(s) : `No spirit answers to those words. The loudest is: ${describe(s)}`,
      cite(s))
  }

  return answer(String(s.id), rel.matched ? describe(s) : `The loudest presence: ${describe(s)}`, cite(s))
}
