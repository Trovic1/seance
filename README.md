# Séance 🕯️

**Ask the dead what broke production.**

Séance is a haunted debugger built for [Kiroween 2026](https://kiroween.devpost.com/)
(category: **Costume Contest**). Paste your logs and every recurring error rises
as a named **spirit**. Then question them on a Ouija board: the planchette spells
the short answer, and the **Medium** explains it with evidence from your logs.

| Spooky | Real |
|---|---|
| Spirit | a cluster of errors with the same normalized signature |
| Temperament (restless / vengeful / wrathful) | severity from count and FATALs |
| The planchette spells `0211` | first sighting at 02:11 UTC |
| "Who summoned this?" | the commit just before the spirit first appeared |

![Séance answering a question on the sample incident](docs/screenshot.png)

Live demo: _coming soon_

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest + fast-check property tests
npm run build
```

Click **Summon the sample haunting** to load *The Night of the Checkout Massacre*,
a synthetic incident with a bad deploy at 02:10.

Try asking:
- *Which spirit is the worst?*
- *When did the cart break?*
- *Is the payments pool still failing?*
- *How many errors?*
- *Goodbye*, which ends the séance

Logs stay in your browser: the default oracle runs locally with no API key.

## How it was built with Kiro

Everything Kiro used lives in [`.kiro/`](.kiro):

- **Specs:** [`.kiro/specs/seance`](.kiro/specs/seance): requirements in EARS form, a design with 8 numbered correctness properties, and the task plan.
- **Steering:** product principles, tech conventions, structure, and a costume design system that only loads for UI files.
- **Hooks:** a property-test guardian, a costume (design-system) check, spec sync, and a manual "Kiro usage diary".
- **MCP:** GitHub and fetch servers ([`.kiro/settings/mcp.json`](.kiro/settings/mcp.json)).

The full write-up is in [`docs/kiro-usage.md`](docs/kiro-usage.md).

## License

MIT
