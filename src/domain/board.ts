/** Board geometry in the SVG viewBox 0 0 1000 640. The single source of glyph positions. */
export const VIEWBOX = { width: 1000, height: 640 }
export const WORDS = ['YES', 'NO', 'GOODBYE'] as const
export const MAX_SPELLED = 12
export const REST = ' '

export interface Glyph {
  token: string
  x: number
  y: number
  /** degrees, so letters follow the arc */
  rotate: number
  kind: 'letter' | 'digit' | 'word' | 'rest'
}

function arc(
  letters: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
): Glyph[] {
  return [...letters].map((token, i) => {
    const deg = from + ((to - from) * i) / (letters.length - 1)
    const t = (deg * Math.PI) / 180
    const rotate = (Math.atan2(ry * Math.cos(t), -rx * Math.sin(t)) * 180) / Math.PI
    return {
      token,
      x: cx + rx * Math.cos(t),
      y: cy + ry * Math.sin(t),
      rotate,
      kind: 'letter' as const,
    }
  })
}

export const GLYPHS: Glyph[] = [
  ...arc('ABCDEFGHIJKLM', 500, 370, 400, 210, 200, 340),
  ...arc('NOPQRSTUVWXYZ', 500, 440, 320, 140, 205, 335),
  ...[...'1234567890'].map((token, i) => ({
    token,
    x: 230 + i * 60,
    y: 482,
    rotate: 0,
    kind: 'digit' as const,
  })),
  { token: 'YES', x: 150, y: 100, rotate: 0, kind: 'word' },
  { token: 'NO', x: 850, y: 100, rotate: 0, kind: 'word' },
  { token: 'GOODBYE', x: 500, y: 572, rotate: 0, kind: 'word' },
  { token: REST, x: 500, y: 385, rotate: 0, kind: 'rest' },
]

const BY_TOKEN = new Map(GLYPHS.map((g) => [g.token, g]))

export function glyphFor(token: string): Glyph {
  const g = BY_TOKEN.get(token)
  if (!g) throw new Error(`No glyph for ${JSON.stringify(token)}`)
  return g
}

export const REST_GLYPH = glyphFor(REST)

/**
 * Reduce any string to something the board can spell: one of WORDS, or up to
 * MAX_SPELLED characters from A–Z, 0–9 and space.
 */
export function sanitize(s: string): string {
  const t = s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .trim()
  if ((WORDS as readonly string[]).includes(t)) return t
  return t
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_SPELLED)
    .trim()
}

/** Split a sanitized answer into board tokens: a whole word, or one glyph per character. */
export function tokenize(spelled: string): string[] {
  if ((WORDS as readonly string[]).includes(spelled)) return [spelled]
  return [...spelled]
}

/** The glyphs the planchette visits, in order. */
export function spellPath(spelled: string): Glyph[] {
  return tokenize(spelled).map(glyphFor)
}
