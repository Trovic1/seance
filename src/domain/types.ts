export type Level = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'unknown'

export interface LogEvent {
  /** 1-based line number in the summoned text */
  lineNo: number
  /** epoch milliseconds, or null when the line has no timestamp */
  ts: number | null
  level: Level
  message: string
  service?: string
  raw: string
}

export type Temperament = 'restless' | 'vengeful' | 'wrathful'

export interface Commit {
  sha: string
  message: string
  author: string
  ts: number
}

export interface Spirit {
  /** 1-based rank by count; what the board spells */
  id: number
  signature: string
  name: string
  temperament: Temperament
  count: number
  firstSeen: number | null
  lastSeen: number | null
  services: string[]
  samples: LogEvent[]
  suspect?: Commit
}

export interface Seance {
  events: LogEvent[]
  spirits: Spirit[]
  commits: Commit[]
}

export type Citation =
  | { kind: 'spirit'; id: number }
  | { kind: 'line'; lineNo: number }
  | { kind: 'commit'; sha: string }

export interface OracleAnswer {
  /** 1–12 board characters, or exactly YES / NO / GOODBYE */
  spelled: string
  explanation: string
  citations: Citation[]
}
