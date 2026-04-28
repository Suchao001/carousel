# Refactor and Migration Plan

## Goal

Make the carousel app usable and predictable first, then decide whether a framework migration is still worth the cost.

Current recommendation:

1. Stabilize behavior
2. Refactor the vanilla codebase into modules
3. Add basic tooling and tests
4. Migrate to a framework only after the core behavior is clear and repeatable

## Why Refactor First

The main risk is not the absence of a framework. The main risk is that the app currently mixes too many responsibilities in one place:

- `app.js` owns state, rendering, editor behavior, export, persistence, and event wiring
- rich text editing depends on `document.execCommand()`
- preview and export share rendering logic indirectly, which makes behavior changes risky
- there is no test coverage for the critical formatting and export paths

Migrating now would likely move unstable behavior into a new stack without reducing product risk.

## Current Findings

### Frontend

- `app.js` is about 1000 lines and contains most application logic
- DOM updates are imperative and spread across many functions
- editor state and view state are tightly coupled
- text formatting behavior relies on browser APIs that are legacy and inconsistent
- `innerHTML` is used in several key flows, which increases debugging cost

### Backend

- `server.cjs` is acceptable for a small local tool
- state persistence stores a raw JSON blob in SQLite
- there is no schema validation for saved state

### Tooling

- no linting
- no formatting rules
- no tests
- no bundler
- frontend loads `jszip` from `/node_modules/...`

## Delivery Strategy

### Phase 1: Stabilize Product Behavior

Goal: define what "works correctly" means before reorganizing the code.

Tasks:

- list all broken or incomplete behaviors
- define expected behavior for each mode:
  - `journey`
  - `text`
- define expected output for:
  - preview
  - PNG export
  - ZIP export
  - state save/load
- verify Thai and English rendering in both preview and exported PNG
- verify mobile and tablet layout behavior

Acceptance criteria:

- there is a written checklist of product behavior
- each major user flow has an expected result
- obvious breakpoints are documented before refactor starts

Suggested issue list to validate:

1. Text formatting does not always preserve selection correctly
2. Font size controls operate on selection only and may feel inconsistent
3. Exported PNG may not match preview exactly when fonts or foreignObject rendering differ
4. Saved state may accept malformed shape because there is no validation
5. Multi-page text behavior is limited and needs clearer rules

### Phase 2: Refactor Without Framework

Goal: separate responsibilities so fixes become cheaper and safer.

Recommended target structure:

```text
docs/
src/
  app/
    bootstrap.js
    state.js
    actions.js
  render/
    journey-svg.js
    text-svg.js
    preview.js
    slide-list.js
  editor/
    journey-editor.js
    text-editor.js
    selection.js
    sanitize.js
  export/
    png.js
    zip.js
  services/
    api.js
    persistence.js
  config/
    templates.js
    defaults.js
  utils/
    escape-xml.js
    text.js
index.html
styles.css
server.cjs
```

Refactor sequence:

1. Extract constants and templates from `app.js`
2. Extract state shape and state mutations
3. Extract SVG generation for journey mode
4. Extract SVG generation for text mode
5. Extract persistence and API calls
6. Extract editor selection and formatting helpers
7. Extract export helpers
8. Replace one large `render()` with smaller render entry points

Acceptance criteria:

- no single frontend file should own all concerns
- rendering logic can be tested without booting the whole UI
- persistence can be changed without touching rendering
- export code can be changed without touching text editor logic

### Phase 3: Tooling Baseline

Goal: stop regressions while continuing product work.

Tasks:

- add `vite` for local frontend build/dev workflow
- move frontend scripts into `src/`
- stop loading browser dependencies directly from `node_modules`
- add ESLint
- add Prettier if desired by team preference
- add a small test runner such as `vitest`

Minimum tests to add first:

1. `sanitizeHtml()` keeps allowed tags and strips others
2. `htmlToInlineXhtml()` converts editable content predictably
3. `autoFitFontSize()` scales text deterministically
4. slide resize logic preserves valid state
5. saved-state hydration handles missing fields safely

Acceptance criteria:

- `npm run dev` starts the app in a normal frontend workflow
- `npm run test` exists
- at least the core pure functions are covered

### Phase 4: Editor Upgrade

Goal: reduce fragility in the text editing experience.

Options:

1. Keep `contenteditable`, but isolate and harden the current logic
2. Replace the formatting layer with a maintained editor library later

Recommendation:

- do not replace the editor during the first refactor
- first isolate the current editor code behind a small module boundary
- after stabilization, decide whether the current editor is still good enough

Exit criteria for keeping current editor:

- selection restore works reliably
- formatting behavior is predictable
- exported content matches preview closely
- browser-specific failures are limited

If these fail after refactor, then replace the editor implementation.

### Phase 5: Decide on Framework Migration

Goal: migrate only if the app actually benefits from component/state architecture.

Migrate if most of the following are true:

- new templates will continue to grow
- UI modes will continue to grow
- component reuse becomes common
- state transitions become harder to reason about
- testing imperative DOM code remains expensive
- future features include collaboration, presets, history, or multi-screen flows

Do not migrate yet if most of the following are true:

- the app remains a small internal tool
- feature set is close to final
- most issues are editor/export bugs rather than UI composition problems

Recommended migration target:

- `React + Vite`

Reason:

- strong component model for editor, sidebar, preview, and slide list
- easier state-driven rendering
- straightforward incremental migration from modularized vanilla code

## Practical Sprint Plan

### Sprint 1

Goal: gain control of behavior and split the highest-risk code.

Tasks:

1. Write a bug checklist from current app behavior
2. Add `src/config/templates.js`
3. Add `src/config/defaults.js`
4. Add `src/utils/escape-xml.js`
5. Add `src/render/journey-svg.js`
6. Add `src/render/text-svg.js`
7. Keep current UI behavior unchanged

Success measure:

- rendering logic is no longer embedded in the main app file

### Sprint 2

Goal: isolate persistence and editing logic.

Tasks:

1. Add `src/services/api.js`
2. Add `src/services/persistence.js`
3. Add `src/editor/sanitize.js`
4. Add `src/editor/selection.js`
5. Move text formatting behavior out of app bootstrap

Success measure:

- editor and persistence logic can be changed independently

### Sprint 3

Goal: add tooling and protect critical behavior.

Tasks:

1. Add Vite
2. Add ESLint
3. Add Vitest
4. Add tests for sanitize and SVG helper logic

Success measure:

- regression surface is smaller and changes are safer

### Sprint 4

Goal: decide whether to migrate.

Tasks:

1. review pain points after refactor
2. estimate React migration scope
3. decide whether to keep modular vanilla or move to React

## Recommended Immediate Next Step

Start with refactor, not migration.

The first concrete implementation step should be:

1. extract rendering and config out of `app.js`
2. leave behavior unchanged
3. then test and fix the broken flows one by one

That path lowers risk and gives a clean base for either:

- continuing in vanilla, or
- migrating to React later with less waste
