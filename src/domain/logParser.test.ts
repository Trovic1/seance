import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { parseLogs } from './logParser'

describe('parseLogs', () => {
  it('Property 5: parser totality — one event per non-empty line', () => {
    fc.assert(
      fc.property(fc.array(fc.string(), { maxLength: 40 }), (lines) => {
        const text = lines.join('\n')
        const expected = text.split(/\r?\n/).filter((l) => l.trim() !== '').length
        expect(parseLogs(text)).toHaveLength(expected)
      }),
    )
  })

  it('reads JSON lines', () => {
    const [e] = parseLogs('{"level":"error","time":"2026-10-31T02:14:00Z","msg":"boom","service":"cart"}')
    expect(e).toMatchObject({ level: 'error', message: 'boom', service: 'cart', ts: Date.parse('2026-10-31T02:14:00Z') })
  })

  it('reads plaintext with level, timestamp and service', () => {
    const [e] = parseLogs('2026-10-31T02:14:00.120Z ERROR [payments] TimeoutError: pool exhausted after 3000ms')
    expect(e).toMatchObject({ level: 'error', service: 'payments', message: 'TimeoutError: pool exhausted after 3000ms' })
  })

  it('keeps unparseable lines as unknown', () => {
    expect(parseLogs('    at Object.<anonymous> (index.js:1:1)')[0].level).toBe('unknown')
  })
})
