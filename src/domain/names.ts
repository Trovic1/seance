const ADJECTIVES = [
  'Weeping', 'Hollow', 'Pale', 'Wailing', 'Forgotten', 'Crimson', 'Silent', 'Drowned',
  'Hungry', 'Faceless', 'Grim', 'Withered', 'Restless', 'Shrouded', 'Bleeding', 'Nameless',
]
const NOUNS = [
  'Widow', 'Wraith', 'Banshee', 'Revenant', 'Phantom', 'Lich', 'Poltergeist', 'Specter',
  'Shade', 'Ghoul', 'Wight', 'Bride', 'Monk', 'Child', 'Lantern', 'Hound',
]

/** FNV-1a 32-bit hash */
export function fnv1a(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

const ERROR_TYPE_RE = /\b([A-Z][A-Za-z]*(?:Error|Exception|Fault|Panic))\b/

/** Deterministic spooky name for a signature, e.g. "The Weeping Wraith of TimeoutError". */
export function spiritName(signature: string): string {
  const h = fnv1a(signature)
  const adj = ADJECTIVES[h % ADJECTIVES.length]
  const noun = NOUNS[(h >>> 8) % NOUNS.length]
  const kind = signature.match(ERROR_TYPE_RE)?.[1]
  return kind ? `The ${adj} ${noun} of ${kind}` : `The ${adj} ${noun}`
}
