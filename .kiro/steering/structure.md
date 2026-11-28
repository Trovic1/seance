---
inclusion: always
---
# Repository structure

```
.kiro/            steering, specs, hooks, MCP settings (must stay committed)
api/              serverless functions (LLM oracle) — deployed with the app
src/
  domain/         pure logic: log parsing, spirit clustering, board geometry, oracles
  data/           sample haunted incident used for the demo and tests
  ui/             React components (Board, Planchette, SpiritList, Medium, Summon)
  styles/         design tokens + global CSS
  App.tsx         composition root: state lives here
docs/             Devpost write-up, demo script
```

Tests sit next to the code as `*.test.ts`.
