import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { spiritName } from './names'
import { normalizeSignature, summonSpirits } from './spirits'
import type { Level, LogEvent } from './types'

const word = fc.stringMatching(/^[g-z]{1,8}$/)
const template = fc.array(word, { minLength: 1, maxLength: 6 })
const levels: Level[] = ['fatal', 'error', 'warn', 'info', 'debug', 'unknown']

const event = fc.record({
  lineNo: fc.nat(),
  ts: fc.option(fc.integer({ min: 0, max: 2e12 }), { nil: null }),
  level: fc.constantFrom(...levels),
  message: fc.string(),
  raw: fc.constant(''),
}) as fc.Arbitrary<LogEvent>

describe('normalizeSignature', () => {
  it('Property 1: idempotent', () => {
    fc.assert(fc.property(fc.string(), (s) => {
      const once = normalizeSignature(s)
      expect(normalizeSignature(once)).toBe(once)
    }))
  })

  it('Property 2: numbers, UUIDs and hex ids do not split spirits', () => {
    const variable = fc.oneof(fc.nat().map(String), fc.uuid(), fc.constant('0xdeadbeef'), fc.constant('a1b2c3d4e5'))
    fc.assert(fc.property(template, fc.array(variable, { minLength: 6, maxLength: 6 }), fc.array(variable, { minLength: 6, maxLength: 6 }), (words, a, b) => {
      const build = (vars: string[]) => words.map((w, i) => `${w} ${vars[i]}`).join(' ')
      expect(normalizeSignature(build(a))).toBe(normalizeSignature(build(b)))
    }))
  })
})

describe('summonSpirits', () => {
  it('Property 3: conservation — counts sum to error+fatal events', () => {
    fc.assert(fc.property(fc.array(event, { maxLength: 60 }), (events) => {
      const total = summonSpirits(events).reduce((n, s) => n + s.count, 0)
      expect(total).toBe(events.filter((e) => e.level === 'error' || e.level === 'fatal').length)
    }))
  })

  it('ranks by count with ids 1..n', () => {
    fc.assert(fc.property(fc.array(event, { maxLength: 60 }), (events) => {
      const spirits = summonSpirits(events)
      spirits.forEach((s, i) => {
        expect(s.id).toBe(i + 1)
        if (i > 0) expect(spirits[i - 1].count).toBeGreaterThanOrEqual(s.count)
      })
    }))
  })

  it('Property 4: names are deterministic and non-empty', () => {
    fc.assert(fc.property(fc.string(), (s) => {
      expect(spiritName(s)).toBe(spiritName(s))
      expect(spiritName(s).length).toBeGreaterThan(0)
    }))
  })
})
