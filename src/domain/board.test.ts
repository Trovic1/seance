import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { GLYPHS, MAX_SPELLED, WORDS, sanitize, spellPath, tokenize } from './board'

describe('board', () => {
  it('Property 6: board closure — sanitize only yields spellable answers', () => {
    fc.assert(fc.property(fc.string({ unit: 'binary' }), (s) => {
      const out = sanitize(s)
      const isWord = (WORDS as readonly string[]).includes(out)
      expect(isWord || /^[A-Z0-9 ]*$/.test(out)).toBe(true)
      expect(out.length).toBeLessThanOrEqual(MAX_SPELLED)
      expect(spellPath(out)).toHaveLength(tokenize(out).length)
      expect(sanitize(out)).toBe(out)
    }))
  })

  it('has a glyph for every letter and digit', () => {
    const tokens = new Set(GLYPHS.map((g) => g.token))
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ') expect(tokens.has(c)).toBe(true)
  })

  it('keeps glyphs inside the viewBox', () => {
    for (const g of GLYPHS) {
      expect(g.x).toBeGreaterThan(40)
      expect(g.x).toBeLessThan(960)
      expect(g.y).toBeGreaterThan(40)
      expect(g.y).toBeLessThan(600)
    }
  })
})
