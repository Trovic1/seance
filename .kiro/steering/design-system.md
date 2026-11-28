---
inclusion: fileMatch
fileMatchPattern: "src/{ui,styles}/**/*"
---
# Costume design system

Category: **Costume Contest**. The UI is judged on being haunting, polished and
functional. Follow these rules for every component.

## Palette (use tokens from `src/styles/tokens.css`, never raw hex in components)
- `--wood-900` #120b07 to `--wood-600` #3a2416: board and backgrounds
- `--parchment` #e9d8b4: primary text on dark
- `--gold` #c9a45c: board glyphs, focus rings, highlights
- `--ectoplasm` #7dffb0: live/active state, the planchette glow, spirit "stirring"
- `--blood` #c2413a: errors, severity "wrathful"
- `--mist` rgba(233,216,180,.08): panel fills

Contrast: body text must meet WCAG AA on `--wood-900`. Never set gold text below 16px.

## Type
- Board glyphs and headings: "IM Fell English SC" (Google Fonts), letter-spaced.
- Body and Medium panel: "Cormorant Garamond" 18px+.
- Evidence (log lines, SHAs): "JetBrains Mono" 14px.

## Motion
- The planchette eases between glyphs (cubic in-out, 450–700ms per glyph, 250ms dwell).
- Candle flicker: subtle opacity/brightness, never more than 8% luminance change.
- Everything respects `prefers-reduced-motion: reduce`: no flicker, the planchette jumps.

## Mapping spooky to meaning
| Spooky element | Meaning |
|---|---|
| Spirit | cluster of errors sharing a normalized signature |
| Spirit temperament (restless / vengeful / wrathful) | severity from count and level |
| Haunting intensity (fog density) | errors per minute in the selected window |
| "Who summoned this?" | commit closest before the spirit's first appearance |
| GOODBYE | ends the séance and resets the board |
