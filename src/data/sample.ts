/**
 * "The Night of the Checkout Massacre" — a deterministic sample incident.
 * 31 Oct 2026, 01:30–03:30 UTC. Deploy v4.13.0 lands at 02:10; things go wrong after.
 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = mulberry32(1031)
const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)]
const hex = (n: number) => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(rand() * 16)]).join('')
const uuid = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`

const START = Date.parse('2026-10-31T01:30:00Z')
const DEPLOY = Date.parse('2026-10-31T02:10:00Z')
const END = Date.parse('2026-10-31T03:30:00Z')
const MIN = 60_000

type Line = { ts: number; text: string }
const lines: Line[] = []

const text = (ts: number, level: string, svc: string, msg: string) =>
  lines.push({ ts, text: `${new Date(ts).toISOString()} ${level} [${svc}] ${msg}` })
const json = (ts: number, level: string, svc: string, msg: string, extra: Record<string, unknown> = {}) =>
  lines.push({ ts, text: JSON.stringify({ time: new Date(ts).toISOString(), level, service: svc, msg, ...extra }) })

function spread(count: number, from: number, to: number, emit: (ts: number) => void) {
  for (let i = 0; i < count; i++) emit(Math.floor(from + rand() * (to - from)))
}

// Background noise all night
spread(260, START, END, (ts) =>
  pick([
    () => text(ts, 'INFO', 'gateway', `GET /api/products ${pick([200, 200, 200, 304])} ${Math.floor(rand() * 90)}ms`),
    () => json(ts, 'info', 'cart', `cart updated for session ${uuid()}`),
    () => text(ts, 'DEBUG', 'payments', `heartbeat ok pool=pg-primary active=${Math.floor(rand() * 8)}`),
    () => json(ts, 'warn', 'auth', `token refresh slow: ${400 + Math.floor(rand() * 600)}ms`),
  ])(),
)

// A restless spirit that was there before the deploy
spread(14, START, END, (ts) => json(ts, 'error', 'auth', `JsonWebTokenError: jwt expired for user ${uuid()}`))

// The deploy
text(DEPLOY, 'INFO', 'deployer', 'deploy checkout-svc v4.13.0 (commit 9c1e4f7) rolled out to 12/12 pods')

// The cart breaks immediately (coupon refactor)
spread(96, DEPLOY + 1 * MIN, END, (ts) =>
  text(ts, 'ERROR', 'cart', `TypeError: Cannot read properties of undefined (reading 'couponCode') at applyDiscount (cart/discount.ts:${41 + Math.floor(rand() * 3)})`),
)

// Retries storm the payments pool
spread(231, DEPLOY + 4 * MIN, END - 5 * MIN, (ts) =>
  json(ts, 'error', 'payments', `TimeoutError: connection pool exhausted after 3000ms (pool=pg-primary, waiting=${20 + Math.floor(rand() * 180)})`, { requestId: uuid() }),
)

// The gateway feels it
spread(64, DEPLOY + 6 * MIN, END - 5 * MIN, (ts) =>
  text(ts, 'ERROR', 'gateway', `upstream 502 from checkout-svc 10.0.3.${10 + Math.floor(rand() * 9)}:8080 after ${2900 + Math.floor(rand() * 200)}ms`),
)

// Redis wobbles
spread(5, DEPLOY + 20 * MIN, DEPLOY + 40 * MIN, (ts) =>
  text(ts, 'ERROR', 'cart', `ECONNRESET reading from redis 10.0.2.7:6379`),
)

// The worker dies
for (const off of [52, 53, 55]) {
  json(DEPLOY + off * MIN, 'fatal', 'invoice-worker', `OutOfMemoryError: JavaScript heap out of memory in invoice-renderer pid ${4000 + Math.floor(rand() * 999)}`)
}

text(END - 4 * MIN, 'INFO', 'deployer', 'rollback checkout-svc to v4.12.3 (commit 1b7d220) complete')

lines.sort((a, b) => a.ts - b.ts)

export const SAMPLE_LOGS = lines.map((l) => l.text).join('\n')
export const SAMPLE_TITLE = 'The Night of the Checkout Massacre'
