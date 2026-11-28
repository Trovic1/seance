---
inclusion: always
---
# Tech stack and conventions

- **Frontend:** Vite 6 + React 19 + TypeScript (strict). No UI framework; hand-written CSS
  using the tokens in `src/styles/tokens.css`.
- **Rendering:** the board is a single inline SVG (`src/ui/Board.tsx`) with a fixed
  `viewBox="0 0 1000 640"`. All glyph positions come from `src/domain/board.ts`; never
  hard-code coordinates in components.
- **Domain logic is pure.** Everything in `src/domain/` is framework-free, side-effect-free
  TypeScript so it can be property-tested. React lives only in `src/ui/` and `src/App.tsx`.
- **Oracles** implement the `Oracle` interface in `src/domain/oracle.ts`. The local oracle
  runs in the browser. The LLM oracle calls `/api/oracle` (a serverless function), which
  holds the API key; never ship a key to the client.
- **Testing:** Vitest + fast-check. Every pure function in `src/domain/` gets at least one
  property-based test describing an invariant, not just an example test.
  Run with `npm test`.
- **Commands:** `npm run dev`, `npm test`, `npm run build`, `npm run lint`.
- Prefer small files (< 200 lines). Named exports only.
