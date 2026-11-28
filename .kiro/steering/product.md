---
inclusion: always
---
# Product: Séance

Séance is a haunted debugging tool. A developer "summons" an incident by pasting or
dropping logs (and optionally linking a public GitHub repo). Séance groups recurring
errors into **spirits**, then lets the developer ask questions on a Ouija board. The
planchette spells a short answer (YES / NO / a commit SHA / a spirit's number), and
the **Medium** panel gives the full, readable explanation with evidence.

## Audience
On-call engineers and students debugging a noisy incident who want to know
"what broke, when, and which change summoned it" without reading 10,000 log lines.

## Product principles
1. **The costume serves the function.** Every spooky element maps to a real concept:
   spirits = error clusters, haunting intensity = error rate, "who summoned this" = suspect commit.
   Never add decoration that hides information.
2. **The board spells, the Medium explains.** Planchette answers are 1–12 characters.
   Anything longer goes to the Medium panel as plain text with cited evidence.
3. **Always readable.** Every answer also appears in the text transcript (aria-live).
   Respect `prefers-reduced-motion`: the planchette jumps instead of gliding.
4. **Works offline first.** The local oracle (heuristics) must answer common questions
   with no API key. The LLM oracle is an upgrade, not a requirement.
5. **Never invent evidence.** The oracle may only cite spirits, log lines, and commits
   that exist in the summoned data.

## Tone
Victorian séance host: theatrical but brief. "The spirit of `TimeoutError` stirs 412 times
since 02:14." Never jokey in a way that obscures the fact.
