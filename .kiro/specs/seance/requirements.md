# Requirements: Séance

## Introduction
Séance turns a noisy incident (logs + optional git history) into a small set of named
"spirits" (error clusters) and answers questions about them through an animated Ouija
board, with a plain-text Medium panel explaining every answer with evidence.

## Requirement 1: Summon an incident
**User story:** As an on-call engineer, I want to paste or drop my logs, so that Séance can find the spirits haunting my system.

### Acceptance criteria
1. WHEN the user pastes text or drops a `.log`, `.txt`, `.json` or `.ndjson` file THEN the system SHALL parse every non-empty line into a log event.
2. WHEN a line is valid JSON with a message field (`message`, `msg` or `error`) THEN the system SHALL read `level`, timestamp (`timestamp`, `time`, `ts`, `@timestamp`) and `service` from it.
3. WHEN a line is plain text THEN the system SHALL extract an ISO-8601 timestamp and level keyword (ERROR, WARN, INFO, DEBUG, FATAL) if present.
4. IF a line cannot be parsed THEN the system SHALL keep it as an `unknown`-level event and SHALL NOT drop it.
5. WHEN the user chooses "Summon the sample haunting" THEN the system SHALL load the bundled sample incident.

## Requirement 2: Reveal spirits
**User story:** As an engineer, I want recurring errors grouped, so that I see 5 problems instead of 5,000 lines.

### Acceptance criteria
1. WHEN events are summoned THEN the system SHALL group events with level ERROR or FATAL by a normalized signature in which numbers, UUIDs, hex IDs, IPs and double-quoted strings are all replaced by the single placeholder `<*>` (single-quoted identifiers are kept, since they usually name the failing field).
2. The sum of all spirit counts SHALL equal the number of ERROR and FATAL events.
3. Each spirit SHALL have a deterministic spooky name derived from its signature (same signature → same name).
4. Each spirit SHALL have a temperament: `wrathful` if it contains FATAL events or ≥ 100 occurrences, `vengeful` if ≥ 10, otherwise `restless`.
5. Spirits SHALL be listed by count, highest first, with first-seen and last-seen times.

## Requirement 3: Ask the board
**User story:** As an engineer, I want to ask questions in plain English, so that I can investigate without writing queries.

### Acceptance criteria
1. WHEN the user submits a question THEN the system SHALL return an answer with a short `spelled` value (1–12 board characters) and a longer `explanation`.
2. The `spelled` value SHALL contain only characters on the board (A–Z, 0–9, space) or exactly one of the words YES, NO, GOODBYE.
3. WHEN the question is a yes/no question ("is", "are", "did", "was", "does", "has") THEN the local oracle SHALL spell YES or NO.
4. WHEN the question asks "how many" THEN the local oracle SHALL spell a number taken from the data.
5. WHEN the question asks "which", "what" or "worst" THEN the local oracle SHALL spell the number of the most relevant spirit (e.g. `3`) and explain it.
6. The explanation SHALL cite only spirit IDs, log lines or commits that exist in the summoned data.
7. WHEN the user types "goodbye" THEN the board SHALL spell GOODBYE and reset the séance.

## Requirement 4: The planchette
**User story:** As a user, I want the planchette to glide to each glyph, so that the answer feels like a séance while staying readable.

### Acceptance criteria
1. WHEN an answer arrives THEN the planchette SHALL visit the glyph of each spelled character in order, dwelling on each.
2. WHILE spelling, the transcript SHALL reveal each character as it is reached, via an `aria-live="polite"` region.
3. IF `prefers-reduced-motion: reduce` is set THEN the planchette SHALL jump between glyphs without easing.
4. The user SHALL be able to skip the animation (Esc or "Reveal now") and see the full answer immediately.

## Requirement 5: Who summoned this? (git correlation)
**User story:** As an engineer, I want to know which commit likely caused a spirit, so that I can revert or fix it.

### Acceptance criteria
1. WHEN the user links a public GitHub repo (`owner/repo`) THEN the system SHALL fetch the latest 100 commits on the default branch.
2. For each spirit, the suspect commit SHALL be the most recent commit authored before the spirit's first-seen time, within 24 hours.
3. WHEN asked "who summoned spirit N" THEN the board SHALL spell the first 7 characters of the suspect SHA, and the Medium SHALL show the commit message, author and time gap.
4. IF no commit qualifies THEN the board SHALL spell NO and the Medium SHALL say no commit precedes the spirit within 24 hours.

## Requirement 6: LLM oracle (optional upgrade)
**User story:** As an engineer, I want richer answers when an API key is configured.

### Acceptance criteria
1. WHEN `/api/oracle` is reachable and configured THEN the system SHALL send the question plus a compact summary (spirits, counts, times, top samples, suspect commits), never the full raw logs.
2. The server SHALL validate the model response against the `OracleAnswer` schema and fall back to the local oracle on any error.
3. The API key SHALL exist only on the server.

## Requirement 7: Atmosphere
**User story:** As a judge, I want the experience to feel haunted, so that it's memorable.

### Acceptance criteria
1. Fog density SHALL reflect error rate (more errors per minute → denser fog).
2. Optional ambient sound (WebAudio drone + creak on each glyph) SHALL be off by default and toggleable.
3. All motion effects SHALL be disabled under `prefers-reduced-motion`.
