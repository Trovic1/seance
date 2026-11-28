# How Kiro was used to build Séance

> Write this as you go: run the **Kiro usage diary** hook at the end of each session.
> Judges score depth and honesty of Kiro use. Replace every _TODO_ with what actually happened.

## Starting point
A scaffold (steering, the spec, hooks, the pure domain core and the first UI) was prepared
before Kiro development began. Spec tasks 1–5 were done in that scaffold; tasks 6–10 were
implemented in Kiro. _TODO: state this plainly in the Devpost write-up too._

## Spec-driven development
- How the spec is structured: EARS acceptance criteria → design with 8 numbered correctness properties → tasks that reference both.
- _TODO: which tasks Kiro implemented from `tasks.md`, and where the spec stopped it going off-track._
- _TODO: one moment comparing spec-driven work with vibe coding (e.g. the atmosphere tasks)._

## Property-based testing
- Every function in `src/domain` has a fast-check property linked to the design doc.
- Bug caught: the property "variable parts don't split spirits" failed because a plain number became `<n>` while a hex id became `<hex>`, so one error type turned into two spirits. Fix: a single `<*>` placeholder. The requirement was updated to match.
- _TODO: what Property 8 (suspect ordering) caught when Kiro built the git correlation._

## Agent hooks
| Hook | Trigger | _TODO: what it caught_ |
|---|---|---|
| Property test guardian | edit in `src/domain` | |
| Costume check | edit in `src/ui`, `src/styles` | |
| Spec sync | edit `requirements.md` | |
| Kiro usage diary | manual | |

## Steering
- `design-system.md` uses `inclusion: fileMatch`, so UI rules only load for UI work.
- _TODO: the steering rule that most changed Kiro's output (e.g. "the board spells, the Medium explains")._

## MCP
- GitHub MCP: _TODO: e.g. pulling real commit histories to test "who summoned this"._
- Fetch MCP: _TODO_

## Kiro powers / CLI / Crew
- _TODO: anything you tried, and how they compared._
