import type { Level, LogEvent } from './types'

const TS_RE =
  /\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:[.,]\d+)?(?:Z|[+-]\d{2}:?\d{2})?/
const LEVEL_RE = /\b(FATAL|CRITICAL|PANIC|ERROR|ERR|WARNING|WARN|INFO|DEBUG|TRACE)\b/i
const BRACKET_RE = /\[([A-Za-z0-9_.-]+)\]/

export function normalizeLevel(value: unknown): Level {
  if (typeof value === 'number') {
    if (value >= 60) return 'fatal'
    if (value >= 50) return 'error'
    if (value >= 40) return 'warn'
    if (value >= 30) return 'info'
    return 'debug'
  }
  if (typeof value !== 'string') return 'unknown'
  const v = value.toLowerCase()
  if (['fatal', 'critical', 'crit', 'panic', 'emerg', 'alert'].includes(v)) return 'fatal'
  if (['error', 'err', 'severe'].includes(v)) return 'error'
  if (['warn', 'warning'].includes(v)) return 'warn'
  if (['info', 'notice', 'information'].includes(v)) return 'info'
  if (['debug', 'trace', 'verbose'].includes(v)) return 'debug'
  return 'unknown'
}

function parseTs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value < 1e12 ? value * 1000 : value
  }
  if (typeof value === 'string') {
    const t = Date.parse(value)
    return Number.isNaN(t) ? null : t
  }
  return null
}

function parseJsonLine(line: string): Omit<LogEvent, 'lineNo' | 'raw'> | null {
  if (!line.trimStart().startsWith('{')) return null
  let obj: unknown
  try {
    obj = JSON.parse(line)
  } catch {
    return null
  }
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) return null
  const o = obj as Record<string, unknown>
  const msg = o.message ?? o.msg ?? o.error
  if (typeof msg !== 'string' && typeof msg !== 'object') return null
  const message = typeof msg === 'string' ? msg : JSON.stringify(msg)
  const service = typeof o.service === 'string' ? o.service : undefined
  return {
    ts: parseTs(o.timestamp ?? o.time ?? o.ts ?? o['@timestamp']),
    level: normalizeLevel(o.level ?? o.severity ?? o.lvl),
    message,
    ...(service ? { service } : {}),
  }
}

function parseTextLine(line: string): Omit<LogEvent, 'lineNo' | 'raw'> {
  let rest = line
  const tsMatch = rest.match(TS_RE)
  const ts = tsMatch ? parseTs(tsMatch[0].replace(',', '.')) : null
  if (tsMatch) rest = rest.replace(tsMatch[0], ' ')
  const lvlMatch = rest.match(LEVEL_RE)
  const level = lvlMatch ? normalizeLevel(lvlMatch[1]) : 'unknown'
  if (lvlMatch) rest = rest.replace(lvlMatch[0], ' ')
  const svcMatch = rest.match(BRACKET_RE)
  const service = svcMatch?.[1]
  if (svcMatch) rest = rest.replace(svcMatch[0], ' ')
  const message = rest.replace(/^[\s:|\-[\]]+/, '').replace(/\s+/g, ' ').trim()
  return { ts, level, message: message || line.trim(), ...(service ? { service } : {}) }
}

/** Parse every non-empty line of `text` into a LogEvent. Never drops a line. */
export function parseLogs(text: string): LogEvent[] {
  const events: LogEvent[] = []
  text.split(/\r?\n/).forEach((raw, i) => {
    if (raw.trim() === '') return
    const parsed = parseJsonLine(raw) ?? parseTextLine(raw)
    events.push({ lineNo: i + 1, raw, ...parsed })
  })
  return events
}
