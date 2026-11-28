import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { WORDS } from './board'
import { parseLogs } from './logParser'
import { localAnswer } from './oracle'
import { summonSpirits } from './spirits'
import type { Seance } from './types'
import { SAMPLE_LOGS } from '../data/sample'

function seanceFrom(text: string): Seance {
  const events = parseLogs(text)
  return { events, spirits: summonSpirits(events), commits: [] }
}

const sample = seanceFrom(SAMPLE_LOGS)
const lineArb = fc.oneof(
  fc.string(),
  fc.tuple(fc.constantFrom('ERROR', 'FATAL', 'INFO', 'WARN'), fc.string(), fc.nat(500)).map(([l, m, n]) => `2026-10-31T02:${String(n % 60).padStart(2, '0')}:00Z ${l} ${m} ${n}`),
)
const question = fc.oneof(
  fc.string(),
  fc.constantFrom('how many spirits?', 'which is the worst?', 'is the payments db still failing?', 'when did spirit 2 appear?', 'goodbye', 'how many errors?', 'did checkout break?'),
)

describe('LocalOracle', () => {
  it('Property 7: oracle honesty — citations exist and spelled is board-safe', () => {
    fc.assert(fc.property(fc.array(lineArb, { maxLength: 30 }), question, (lines, q) => {
      const s = seanceFrom(lines.join('\n'))
      const a = localAnswer(q, s)
      expect(a.spelled.length).toBeGreaterThan(0)
      expect((WORDS as readonly string[]).includes(a.spelled) || /^[A-Z0-9 ]{1,12}$/.test(a.spelled)).toBe(true)
      for (const c of a.citations) {
        if (c.kind === 'spirit') expect(s.spirits.some((x) => x.id === c.id)).toBe(true)
        if (c.kind === 'line') expect(s.events.some((e) => e.lineNo === c.lineNo)).toBe(true)
        if (c.kind === 'commit') expect(s.commits.some((x) => x.sha === c.sha)).toBe(true)
      }
    }))
  })

  it('answers yes/no questions with YES or NO', () => {
    expect(['YES', 'NO']).toContain(localAnswer('is the payments pool exhausted?', sample).spelled)
  })

  it('says goodbye', () => {
    expect(localAnswer('Goodbye', sample).spelled).toBe('GOODBYE')
  })

  it('counts spirits', () => {
    expect(localAnswer('how many spirits are there?', sample).spelled).toBe(String(sample.spirits.length))
  })
})
