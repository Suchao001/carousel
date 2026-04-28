# AGENT Guide

## Project Shape
- App type: static browser app served by `node server.cjs`
- Entry points:
  - UI/runtime: `app.js`
  - server: `server.cjs`
  - styles: `styles.css`
- Tests: `npm test`

## Text Mode Architecture
- `Text Only` mode is no longer `contenteditable`.
- It uses a markdown-like textarea plus a custom parser in `src/utils/markdown.js`.
- Preview/export for text mode is rendered through `src/render/text-svg.js`.

## Supported Text Syntax
- Headings:
  - `#` = H1
  - `##` = H2
  - `###` = H3
- Inline:
  - `**bold**`
  - `*italic*`
  - `` `code` ``
- Selected font wrapper:
  - `[font=serif]...[/font]`
  - `[font=sans]...[/font]`
  - `[font=mono]...[/font]`
  - `[font=display]...[/font]`
  - `[font=modern]...[/font]`
- Selected alignment wrapper:
  - `[center]...[/center]`
- Blank lines:
  - preserved and rendered as vertical spacing

## Important Parser Rules
- Font wrapper and heading markers can be used in either order:
  - `### [font=mono]Title[/font]`
  - `[font=mono]### Title[/font]`
- If you add new wrappers, update both:
  - `markdownToPlainText()`
  - `renderInline()` / heading parsing

## Text Mode State Shape
- `state.textOnly` fields:
  - `template`
  - `pages`
  - `activePage`
  - `slides`
- Each text slide currently uses:
  - `html` (actually markdown-like source text)
  - `headerLeft`
  - `headerRight`
  - `fontSize`
  - `blockSizes: { h1, h2, h3, p }`
- Persistence normalization lives in `src/services/persistence.js`.
- When adding new per-slide fields, update:
  - `DEFAULT_STATE`
  - persistence load normalization
  - any "make empty slide" helper

## Page Count Behavior
- Text mode page count is dynamic now, not limited to 2.
- Current cap is `20`.
- Main logic:
  - UI submit handler: `src/app/ui-handlers.js`
  - page tab rendering: `src/render/ui.js`
  - state load normalization: `src/services/persistence.js`

## Font / Thai Text Notes
- Thai-safe fallback stacks are defined in `src/config/templates.js`.
- Per-selection font changes are implemented through `[font=...]...[/font]`, not DOM spans in the editor.
- Thai clipping fix for selected font-wrapped text is implemented in `src/utils/markdown.js` inline span styles.

## Preview / Renderer Notes
- `src/render/text-svg.js` uses `foreignObject`.
- First block gets a controlled upward offset via `allowFirstBlockOverflow()`.
- Be careful when changing:
  - top padding
  - heading scale
  - overflow behavior
- Bad changes here easily cause:
  - Thai top marks clipping
  - heading collision with header
  - export mismatch vs preview

## PNG Export Caveat
- Canvas export can be tainted by remote fonts.
- `src/export/png.js` sanitizes SVG font families to local/system fallbacks before `toDataURL()`.
- If export breaks again with `SecurityError: Tainted canvases may not be exported`, check this file first.

## When Editing Text Features
- Prefer minimal changes in:
  - `src/utils/markdown.js`
  - `src/editor/text-handlers.js`
  - `src/render/text-svg.js`
- Avoid reintroducing `contenteditable` unless explicitly intended.
- Keep preview and export behavior aligned.

## Verification Checklist
- Run `npm test`
- For text-mode changes, manually verify:
  - preview updates
  - page tabs still work
  - export PNG still works
  - Thai text does not clip
  - heading syntax and wrappers still compose correctly
