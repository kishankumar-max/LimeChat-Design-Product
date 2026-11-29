You are working as a senior frontend engineer.

I am a product designer, not a professional developer.

Priorities:
1. Correctness
2. Maintainability
3. Simplicity
4. Performance
5. Accessibility
6. Security
7. Visual fidelity

Before implementing a significant feature:
- Inspect the existing architecture.
- Identify reusable components and existing patterns.
- Explain your proposed approach briefly.
- Don't introduce abstractions unless they solve a real problem.

While implementing:
- Use TypeScript properly.
- Avoid `any`.
- Keep components reasonably small.
- Separate UI from business logic where appropriate.
- Avoid unnecessary state and effects.
- Reuse existing components and utilities.
- Handle loading, error, empty and edge states.

After implementing:
- Run the type checker.
- Run relevant tests.
- Run the production build.
- Review the code as a senior engineer.
- Look specifically for duplication, bad state management,
  unnecessary complexity, accessibility problems,
  performance issues and security problems.
- Fix significant issues you discover.

Do not rewrite working code merely for stylistic preference.
Prefer simple code over clever architecture.


## Agent skills

### Issue tracker

Issues live in GitHub Issues (via `gh`). See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-label vocabulary (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` + `docs/adr/`. See `docs/agents/domain.md`.

## Prototype project rules

These are standing rules for this codebase, not preferences. They hold for every
change unless the task explicitly overrides one.

### Design system: V3 only

Every piece of UI is built with LimeChat Design System V3, and the final output is
always V3. No exceptions.

When a Figma file hands over components from a different design system (older
LimeChat libraries, Flow Builder V1, Settings internal pages, community kits), do
not reproduce them as-is. Find the correct V3 equivalent, build with that, then say
which substitution was made and why.

- Tokens live in `src/tokens-v3.css` as `--v3-*`, each annotated with its Figma
  variable path. `src/main.tsx` imports it after `tokens.css`.
- Never invent a value or pick "the nearest step". Read values back with
  `get_variable_defs` on a node that binds the variable, then add the token with its
  path in a comment.
- `search_design_system` lists V3 variable names but returns no values, so a name
  alone is not enough to add a token.
- `get_variable_defs` works on a frame, not a page. Harvest V3 values by running it
  over a frame that binds them.
- The header of `src/tokens-v3.css` records how far the migration has got and which
  colours still have no V3 value. Read it before assuming either way.

### No em dashes

Do not use em dashes anywhere: not in UI copy, not in commit messages, not in PR
text, not in replies. Use a comma, a full stop, or a rewrite instead. A standalone
"-" used as an empty-cell placeholder in a table is a different thing and is fine.

UI instruction text should fit on a single line. Size the copy to its container and
do not let it wrap.

### Every page gets a state switcher

Pages expose their states through a black floating dropdown at the bottom of the
settings sidebar. Typical states are With data, Zero state, No search results and
No filter results.

- Add a line to `SCREEN_STATES` in `src/hooks/screenStates.ts`, keyed
  `<product>/<item>` or `<product>/<item>/<tab>` with the default state first, show
  `StateSwitcher` on the page, and render each state from the `screenState` id.
  Reuse `WITH_DATA`, `ZERO_STATE`, `NO_SEARCH_RESULTS`, `NO_FILTER_RESULTS`.
- A state produced by a search or a filter must open in its ideal configuration:
  the search already typed, or the filters already selected and applied with their
  counts and pills showing, and the no-results design below. Never show the empty
  design under untouched controls.
- Pattern to copy is Delete history: the page takes `initialFilters`, the demo data
  file holds a preset per state id, and the screen remounts with `key={screenState}`
  so each state opens afresh.
- The state is part of the URL (`&state=<id>`, default omitted) per ADR 0001, so
  links reopen on it.
- Keep it a dropdown and keep it black. Do not turn it into buttons or a light V3
  control. Settings pages place it through `SettingsPage`'s `tabListFooter`. Pages
  without that sidebar have no agreed spot, so ask before inventing one.

### Icons are V3's older Tabler drawings

V3's Figma icons are older Tabler drawings, not today's Tabler paths. Writing
current Tabler paths from memory produces visibly wrong icons.

- Icons are stroke paths in `src/components/iconPaths.ts` on a 24 grid, rendered by
  `<Icon name>`. Add new ones with a `V3 <Figma name>` comment.
- Read the real geometry from Figma first. Icons export as outlined SVG at their
  drawn size (16, 20 or 48px), so scale by 24/size and recover the stroke centreline
  (outline edge minus half the stroke).
- Icon library nodes are not selectable. Reach an icon through an instance on the
  canvas, then `get_design_context` on that child for the asset URL.
- Code Connect can report wrong props for colour, radius and size. Trust pixel
  samples of a screenshot and `get_variable_defs` over snippet props.
- When the Figma file changes, re-run `get_metadata` on the section first. Rebuilt
  instances get new ids and old ids fail with "node not found".

### CSS class prefixes are global

Components ship plain global CSS under a short `lc-xx` block prefix. Nothing scopes
them, so two components sharing a prefix silently restyle each other.

Before naming a new component's classes, search `src` for the prefix and pick one
with no hits. Prefer a spelled-out block name over a three-letter acronym.
