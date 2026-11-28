# Design: Séance

## Overview
A client-side React app with a pure domain core. Data flows one way:

```
raw text ──parseLogs──▶ LogEvent[] ──summonSpirits──▶ Spirit[]
                                         │
GitHub commits ──correlate──────────────▶│ (suspect commit per spirit)
                                         ▼
question ──Oracle.ask(question, Séance)──▶ OracleAnswer { spelled, explanation, citations }
                                         │
                spellPath(spelled, BOARD) ▼
                      Waypoint[] ──▶ <Planchette/> animation + transcript
```

## Data models (`src/domain/types.ts`)
- `LogEvent { lineNo, ts: number|null, level: Level, message, service?, raw }`
- `Spirit { id: number, signature, name, temperament, count, firstSeen, lastSeen, samples: LogEvent[], suspect?: Commit }`
- `Commit { sha, message, author, ts }`
- `OracleAnswer { spelled: string, explanation: string, citations: Citation[] }`
- `Citation = { kind: 'spirit', id } | { kind: 'line', lineNo } | { kind: 'commit', sha }`

## Components
| Module | Responsibility |
|---|---|
| `domain/logParser.ts` | `parseLogs(text): LogEvent[]` (JSON lines + plaintext) |
| `domain/spirits.ts` | `normalizeSignature`, `summonSpirits(events)` |
| `domain/names.ts` | `spiritName(signature)`: deterministic FNV-1a hash → adjective + noun |
| `domain/board.ts` | glyph layout (letters on two arcs, digits row, YES/NO/GOODBYE), `sanitize`, `spellPath` |
| `domain/oracle.ts` | `Oracle` interface, `LocalOracle` heuristic intents |
| `domain/git.ts` | `correlate(spirits, commits)` (spec task 6) |
| `ui/Board.tsx` | static SVG board |
| `ui/Planchette.tsx` | rAF animation over waypoints, reduced-motion aware |
| `ui/Medium.tsx` | transcript (aria-live) + explanation + citations |
| `ui/SpiritList.tsx` | spirit cards with temperament badges |
| `ui/Summon.tsx` | paste / drop / sample |

## Correctness properties (property-based tests)
1. **Normalization is idempotent:** `normalize(normalize(s)) === normalize(s)`.
2. **Variable parts don't split spirits:** two messages that differ only in numbers / UUIDs / hex collapse to one signature.
3. **Conservation:** `sum(spirit.count) === count(events where level ∈ {error, fatal})`.
4. **Names are deterministic:** `spiritName(s) === spiritName(s)`, and names are non-empty.
5. **Parser totality:** `parseLogs(text).length === number of non-empty lines` for any text.
6. **Board closure:** for any string, `sanitize(s)` only contains board glyphs and is ≤ 12 characters; `spellPath(sanitize(s))` has one waypoint per glyph token.
7. **Oracle honesty:** for any question, every citation of a `LocalOracle` answer refers to an existing spirit / line / commit.
8. **Suspect ordering:** a suspect commit's `ts` is ≤ the spirit's `firstSeen` and within 24 h.

## Error handling
- Unparseable lines become `unknown` events (never dropped).
- Oracle failures fall back to `LocalOracle`; the Medium notes "the spirits are faint (offline)".
- GitHub rate limit → Medium message, board spells NO.

## Accessibility
- Transcript is the source of truth for screen readers; the SVG board is `aria-hidden` apart from its title.
- All controls are keyboard reachable; Esc skips spelling.
