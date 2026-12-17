# Plan: Find a tab by terminal id

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-17). Type: feature. Delivery: autonomous. Codex: no.

## Problem

Etienne cannot find a tab in the space finder by a terminal id such as `t117` or `vps/t51`. He meets these ids in hc messages (`<hc from="t61">`, "coordinator is t230"), in pane header labels (the herdr-terminal-ids mod), and in partial memory. Today the query matches only the space name, the tab name and the agent program names (`matches()` in `mods/space-finder/main.js`). A tab row also never says which terminals it holds, so the finder cannot serve as an id lookup either.

## Proposed outcome

In search mode, typing a terminal id, or the start of one, puts the tree that holds that terminal above every tree with only fuzzy matches in its group, and the tab first within its space. Enter on that row focuses that terminal. Every tab row shows its terminal ids at its right end, and an id query draws the matched ids bright.

## Affected users and systems

- Etienne, and anyone who installs the mod by clone and symlink.
- `mods/space-finder/main.js`: `matches()`, `go()`, the tab row in `render()`.
- herdr host API: reads `panes()` (`pane`, `terminal`, `tab`) and `terminals()` (`address`, `parent`, `state`); runs `tab.select` and `pane.focus {pane}`.

## Constraints

- One-file `main.js` that imports only `herdr`, `gpui-kit`, `gpui-base`; QuickJS runtime (no Node APIs, no newer built-ins such as `Object.groupBy`).
- `rows()` stays the only row-building function; key handling stays in `onKey()`.
- Picker-derived code keeps its Apache-2.0 header.
- Permissions: none needed. No new dependency, system tool, migration or deploy file.

## In scope

- Id match in search mode: prefix of a terminal id, exact ranked above prefix, both above every fuzzy match in the same group. A tree still ranks as one unit: a worktree tab shows under its main checkout's tabs, as today.
- A tab's ids: its pane terminals plus each live sub-agent whose parent chain reaches one.
- Remote ids: match the full address (`vps/t51`) and the bare id after the slash (`t51`).
- An id match only when the bare part of the query is `t`, a digit, then base-36 characters (`t1`, `t117`, `vps/t5`).
- Id label on every tab row, after the agent names: every id of the tab, dim; ids the query matches, bright.
- Enter (and click) on an id-matched row selects the tab and focuses the best matched terminal; a pane-less sub-agent focuses its nearest ancestor with a pane.
- An id match follows the same filter rules as a fuzzy match: groupOf, divider, chip counts.
- Docs: README, CHANGELOG, GLOSSARY, header comment of `main.js`.

## Out of scope

- Copying an id on click (the herdr-terminal-ids mod does that).
- One row per terminal: rows stay one per tab.
- Matching a terminal's `name` or title in the fuzzy text; a possible later change.
- Ids in the fuzzy text: they never join it.

## Acceptance criteria

- Typing `t117` shows the tab that holds terminal `t117` first, above a tab named `t117-notes` that matches `t117` by fuzzy text only.
- Typing `t11` lists the tabs that hold `t117` and `t11y` before every fuzzy match; a tab holding exactly `t11` ranks above both.
- Typing `t` or `te` ranks tabs by fuzzy score only, as today.
- Sub-agent `t2a3`, started by pane terminal `t117`, has no pane: typing `t2a3` shows the tab of `t117`.
- Typing `t51` shows both the local tab with `t51` and the `vps` tab with `vps/t51`; `vps/t51` shows only the remote one; `vps/t5` matches the remote one by prefix.
- Enter on the `t117` row selects its tab and focuses terminal `t117`; Enter on the `t2a3` row focuses `t117`.
- Enter on a row matched only by fuzzy text selects its tab as today, with no terminal focus.
- Every tab row shows `t117 · t2a3` after its agent names, dim; with query `t117`, `t117` is bright.
- Filter `blocked`, query `t117`, its tab idle: the tab shows below `in other filters: 1`, and the chips count it.
- A worktree space nested under its main checkout holds `t117`: typing `t117` puts that tree first; the worktree tab shows under the main checkout's head, as every nested tab does.

## Decisions

- Ids come from agent messages, pane headers and partial memory — the rule must work for full and partial ids.
- Match a query that is a prefix of a terminal id; an exact id ranks above a prefix, both above every fuzzy match; ids never join the fuzzy text — `t5` must not match almost every tab through subsequence.
- A tab's ids are its pane terminals plus each live sub-agent whose parent chain reaches one — an id from any hc message then finds its tab.
- Match both the full address (`vps/t51`) and the bare id after the slash (`t51`) — the hc tag and the header label both work.
- Enter on an id-matched row focuses the matched terminal — the id names a terminal, so the keyboard lands there.
- The row shows which id matched — with a prefix query several tabs match, and the label says why each is there.
- An id match goes through groupOf like any query match — one rule for every match; the divider already shows other-filter matches.
- An id match needs `t` plus a digit — ids Etienne meets start with `t` and a digit, so `te`, `ta` and the like stay fuzzy for tab names such as `tests`.
- Show ids on every row, also without an id query, sub-agents included — Etienne can read an id before typing it.
- With an id query the label keeps every id and draws the matched one bright — the label stays stable while typing.
- The id label sits after the agent names — the tab name keeps its place on the left.
- Rows stay one per tab — rows() stays tab-based.
- Terminal names stay out of this plan — a separate behaviour that could ship alone.
- Delivery autonomous, without Codex — Etienne's choice at the delivery question.
- Design 1: two exported pure functions, `terminalsByTab(panes, terminals)` and `idMatch(query, terminalId)`, index built once per `matches()` call — direct unit tests, O(P + T), never stale; Etienne picked these names.
- The riskiest point is whether `pane.focus` lands in the tab; it gets a manual check in herdr-app — the stubs cannot prove host behaviour.
- GLOSSARY.md gets one new term, **Terminal id**; "id match" and "id label" stay plain words — Etienne picked only that term.

## Open questions

None.

## Design

### Domain terms

- **Terminal id** (new) — a terminal's herdr address, bare on this computer (`t117`) and with a machine prefix on another (`vps/t51`).
- Existing: query, search mode, filter, filter group, other-filter group, divider, chip.
- Plain words in code, not glossary terms: id match, id label, sub-agent, focus terminal.

### Diagrams

Before:

```mermaid
classDiagram
  class SpaceFinder {
    matches(q) found, counts
    rows() Row[]
    go(r, cx)
    render()
  }
  class functions {
    score(query, text) number|null
    groupOf(filter, query, status) Group|null
    nest(found) Tree[]
    order(trees, query) Tree[]
  }
  SpaceFinder --> functions : calls
  SpaceFinder --> herdr : reads spaces agents terminals panes
```

After:

```mermaid
classDiagram
  class SpaceFinder {
    matches(q) found, counts
    rows() Row[]
    go(r, cx)
    render()
  }
  class functions {
    score(query, text) number|null
    terminalsByTab(panes, terminals) Map
    idMatch(query, terminalId) number|null
    groupOf(filter, query, status) Group|null
  }
  SpaceFinder --> functions : calls once per tab
  SpaceFinder --> herdr : reads panes and terminals once per matches()
  SpaceFinder --> herdr : runs tab.select then pane.focus pane
```

Enter on an id-matched row:

```mermaid
sequenceDiagram
  participant E as Etienne
  participant F as SpaceFinder
  participant H as herdr
  E ->> F : Enter on row (best hit t117)
  F ->> H : closeOverlay
  F ->> H : run tab.select {id}
  F ->> H : run pane.focus {pane: pane of t117}
```

### Signatures

```js
/** @typedef {{ address: string, pane: string }} TabTerminal
 *  address: the terminal id; pane: the pane id of the terminal itself, or for a sub-agent of its nearest ancestor with a pane */

/** Every tab's terminals: pane terminals in pane order, then live sub-agents in parent-walk order.
 *  @param {PaneInfo[]} panes @param {Record<string, any>[]} terminals @returns {Map<string, TabTerminal[]>} keyed by tab id */
export function terminalsByTab(panes, terminals) {}

/** Id match of a query against one terminal id. Null unless the bare part of the query (after any `machine/`)
 *  is `t`, a digit, then base-36 characters. Compares case-insensitively against the full id and, for a query
 *  without `/`, the part after the id's `/`. @param {string} query trimmed @param {string} terminalId
 *  @returns {number|null} ID_EXACT on equality, ID_PREFIX on a prefix, else null */
export function idMatch(query, terminalId) {}
```

`Match` gains `terms: TabTerminal[]`, `hits: string[]` (matched ids) and `focus: string|null` (the pane id of the best hit). The `ctx` row carries them through `rows()` unchanged. `matches(q)` sets `s` to the larger of the fuzzy score and the best id score; a tab with neither stays out. `go(r)` runs `pane.focus {pane: r.focus}` after `tab.select` when `r.focus` is set. An explicit pane id targets a model pane (herdr.d.ts), so a visible layout terminal block elsewhere cannot take the focus. `render()` adds the id label after the agent names.

`SpaceFinder#idLabel(t, r)`, a render helper beside `glyph(t, st)`, draws the id label:

```js
/** A tab's terminal ids, dim; the ids the query matches, bright. Does not shrink, so the tab name truncates first.
 *  @param {any} t theme @param {Row} r a "ctx" row */
idLabel(t, r) {}
```

Not checked: JavaScript mod, JSDoc types only (no Steep, no RBS).

### Complexity

- `matches()` reads `panes()` once (already does) and `terminals()` once (already does); `terminalsByTab` builds a parent→children map once: O(P + T) per call.
- Per tab: `idMatch` over that tab's terminals; overall O(T) per call. No new host reads, so `rows()` running several times per keystroke stays linear.
- `go()`: two `run` calls instead of one, only for an id-matched row.

### Invariants

- An id match outranks every fuzzy match: `ID_PREFIX` exceeds any `score()` result for a query that passes the id gate. Enforced by the constants; proved by a unit test with a long, fully matching text.
- A query whose bare part is not `t` plus a digit never id-matches (`t`, `te`, `vps`). Enforced in `idMatch`.
- Ids never join the fuzzy text. Enforced in `matches()`; proved by `t5` not matching a tab whose ids contain `t`, `5` only as a subsequence.
- `focus` is always a pane in that tab. Enforced by `terminalsByTab`.
- A terminal is listed under one tab only: the parent walk stops at a terminal that has its own pane (`terminal.keep` can give a sub-agent a pane in another tab). Enforced by `terminalsByTab`.

### Alternatives

1. **Two exported functions, index per `matches()` call** (chosen): `terminalsByTab` + `idMatch`. Rules sit in pure functions with direct unit tests; one O(P + T) pass per call.
2. **Least change, inline in `matches()`**: filter `ps` and walk `live` per tab, like `teamOf`. Smallest diff, but O(tabs × (P + T)) per `rows()`, and the id rules can only be tested through the whole finder. Rejected.
3. **Index cached on the finder at `init`**: cheapest per render. Rejected: terminals start, end and move while the finder is open, so a cached index can send Enter to a terminal that is gone or moved; the snapshot rule covers only git answers.

## Design decisions

- Score constants: `ID_PREFIX = 100000`, `ID_EXACT = 200000`. `score()` adds at most 33 points per query character (10 + 8 + 15), so it stays below `ID_PREFIX` for any query under about 3000 characters. The gate does not limit length; the bound comes from the per-character cap. Prefix matches tie with each other; `order()` then breaks ties by blocked first, then space index, as today.
- Best hit for Enter: exact before prefix, then pane terminals before sub-agents, then pane order. All ids that match are bright, not only the best one.
- The id label shows ids as herdr gives them: `vps/t51` on a remote tab, `t117` here.
- Width: the id label gets `.flex_none()`, so it does not shrink; the tab name truncates first (it already has `flex_1().truncate()`). Each id is its own child with its own `text_color` (`foreground` when matched, `dim` otherwise), separated by ` · ` children.
- `teamOf` and the `+N` team count stay as they are. `terminalsByTab` walks from every pane terminal, `teamOf` only from agents; merging them is a refactor for another change.
- Live terminals only: a sub-agent whose `state` is not `live` gives no id. A pane always holds a live terminal or a mod (`terminal: null`, skipped).
- A sub-agent whose parent cannot be mapped (herdr.d.ts: such parents stay as the core reported them) belongs to no tab and matches nothing.
- Version: release 0.4.0 in `CHANGELOG.md` and `package.json` in this branch, as 0.3.0 was.

## Integration points

- herdr host API, read: `panes()` (`pane`, `terminal`, `tab`), `terminals()` (`address`, `parent`, `state`).
- herdr host API, run: `tab.select {id}`, then `pane.focus {pane}`. herdr.d.ts: `pane.focus {terminal}` "prefers the first visible layout terminal block", while "an explicit pane id targets a model pane"; so the finder passes the pane id. The manual check proves it lands in the selected tab.
- Test stubs: `test/stubs/herdr.js` already serves `fixture.panes` and `fixture.terminals`; no stub change needed.

## Files that change

- `mods/space-finder/main.js` — `terminalsByTab`, `idMatch`, `ID_PREFIX`, `ID_EXACT`; `Match` and `ctx` row typedefs gain `terms`, `hits`, `focus`; `matches()` uses the index; `go()` focuses the terminal; `render()` adds the id label; header comment mentions terminal ids.
- `test/helpers.js` — `addSpace` tab option `terminals: [id, ...]` adds a pane per id (`{ pane, tab, terminal, cwd }`, `cwd` the space's folder) and a live terminal; new `addSubAgent(address, parent)` adds a pane-less live terminal.
- `test/id_match.test.js` — new, unit tests of `idMatch`.
- `test/terminals_by_tab.test.js` — new, unit tests of `terminalsByTab`.
- `test/space_finder.test.js` — acceptance tests below.
- `README.md` — a bullet for terminal ids; the Keys table's Enter row says "go to the tab, or the matched terminal".
- `RECIPE.md` — "What you see" (the tab row's id label), "How it behaves" (the id match rule, Enter and click on an id match), "Built from" (adds `pane.focus`, `panes()` pane ids, `terminals()` parent walk), "Done when" (id search and focus).
- `GLOSSARY.md` — **Terminal id**.
- `CHANGELOG.md`, `package.json` — 0.4.0, Added: find a tab by terminal id.

## Order of work

1. Add the helper options in `test/helpers.js`. The per-id panes keep the space's folder as `cwd`, and the default first pane stays first, so `place()` and the git and nesting tests do not change; run `npm test` to prove it.
2. Write the acceptance test `typing a terminal id puts its tab above fuzzy matches`, run it, watch it fail for the missing feature.
3. Write the `idMatch` unit tests, then `idMatch` and the constants.
4. Write the `terminalsByTab` unit tests, then `terminalsByTab`.
5. Use both in `matches()`; make the first acceptance test pass.
6. Add the remaining acceptance tests one by one: prefix, gate, sub-agent, remote, filter group.
7. `go()`: tests for Enter on an id match, a sub-agent, and a fuzzy-only row; then the code.
8. `render()`: the id label test, then the label.
9. Docs: header comment, README, RECIPE, GLOSSARY, CHANGELOG and `package.json`.
10. `npm test`, `npm run lint`, `herdr-app check mods/space-finder`; then the manual checks in herdr-app.

## Risks

- `pane.focus {pane}` might still not land in the selected tab's pane. The pane id avoids the layout-block preference by design; the manual check confirms it. If it misbehaves, Enter keeps `tab.select` and the delivery escalates before changing behaviour.
- A remote pane's `terminal` may come without its machine prefix. Then `vps/t51` would not match; `t51` still would. Manual check with a connected machine when one is available; otherwise a recorded limitation.
- A tab with many sub-agents gives a long id label that squeezes the tab name. Accepted by the decision to show sub-agent ids.
- Rejected: ids in the fuzzy text (noise), a cached index (stale), a row per terminal (rows() stays tab-based).

## Proof

- Typing `t117` shows its tab first, above the fuzzy match `t117-notes` (the test first asserts `t117-notes` matches without ids) → `test/space_finder.test.js` `typing a terminal id puts its tab above fuzzy matches`
- Typing `t11` lists `t117` and `t11y` tabs before fuzzy matches; exact `t11` ranks first → `test/space_finder.test.js` `a terminal id prefix lists its tabs, the exact id first`
- Typing `t` or `te` ranks by fuzzy score only → `test/space_finder.test.js` `a query without t and a digit never matches a terminal id`
- Sub-agent `t2a3` finds the tab of `t117` → `test/space_finder.test.js` `a sub-agent id finds the tab of its parent pane`
- `t51` shows the local and the `vps` tab; `vps/t51` only the remote; `vps/t5` by prefix → `test/space_finder.test.js` `a remote terminal id matches with and without its machine`
- Enter on `t117` runs `tab.select`, then `pane.focus` with the pane of `t117`; on `t2a3`, the pane of `t117` → `test/space_finder.test.js` `enter on a terminal id match focuses that terminal`
- Enter on a fuzzy-only row selects the tab, no focus → `test/space_finder.test.js` `enter goes to the tab` (extended: no `pane.focus` call)
- Every tab row shows `t117`, `·`, `t2a3` as label children; with query `t117`, `t117` has `text_color` `#foreground` and `t2a3` `#dim` (the stub theme's names) → `test/space_finder.test.js` `a tab row shows its terminal ids and brightens the matched ones`
- Filter `blocked`, query `t117`, idle tab below `in other filters: 1`, chips count it → `test/space_finder.test.js` `a terminal id match outside the filter shows below the divider`
- A worktree tab with an id match keeps its tree, and the tree ranks first → `test/space_finder.test.js` `a terminal id in a worktree space ranks its whole tree first`
- Invariant: an id match outranks every fuzzy match, enforced by `ID_PREFIX` → `test/id_match.test.js` `a prefix scores above the best fuzzy score for the same query` (long gate-passing query)
- Invariant: ids never join the fuzzy text, enforced in `matches()` → `test/space_finder.test.js` `t5 does not match a tab through its terminal ids as a subsequence`
- Invariant: `focus` is a terminal with a pane in that tab, enforced by `terminalsByTab` → `test/terminals_by_tab.test.js` `a sub-agent focuses its nearest ancestor with a pane`
- Enter lands in the selected tab's pane → check: in herdr-app, open a tab with two panes plus a visible layout terminal block elsewhere; type the id of the second pane; press Enter; the keyboard is in that pane.
- A remote id carries its machine → check: with a connected machine, type `<machine>/t…` of a remote pane; its tab shows.
- The mod loads → check: `herdr-app check mods/space-finder`.

Per changed file, the unit tests expected:

- `test/id_match.test.js`: `an exact id scores ID_EXACT`, `a prefix scores ID_PREFIX`, `matching ignores case`, `a bare query matches the id after its machine`, `a machine query matches only that machine`, `t alone, te and vps never match`, `a non-prefix returns null`, `a prefix scores above the best fuzzy score for the same query` (with a long query that still passes the gate, against a text that matches it fully).
- `test/terminals_by_tab.test.js`: `lists pane terminals in pane order`, `adds live sub-agents after the pane terminals`, `a sub-agent focuses its nearest ancestor with a pane`, `skips mod panes and terminals that are not live`, `a sub-agent with an unknown parent belongs to no tab`, `a kept sub-agent with its own pane belongs only to that pane's tab`, `each terminal carries the pane id to focus`.

Test setup: the herdr stub's `fixture.panes` and `fixture.terminals`; `addSpace` gains a per-tab `terminals` option, and `addSubAgent(address, parent)` adds a pane-less live terminal. Bright and dim are read from each label child's recorded `text_color` call (`$calls` in the gpui-kit stub); `renderTexts()` returns the ids and separators as separate strings.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (Claude)

- Use `pane.focus {pane}` instead of `pane.focus {terminal}`, because an explicit pane id targets a model pane → fixed (`TabTerminal` carries `pane`; `go` runs `pane.focus {pane}`; diagrams, integration points, risks and Proof updated)
- The first acceptance test's rival `t1-notes` does not fuzzy-match `t117` → fixed (rival is now `t117-notes`, which scores 93; the test first asserts it matches without ids)
- "Above every fuzzy match" ignores the group rule and the tree rule → fixed (outcome and scope say "in its group" and "a tree ranks as one unit"; new criterion and test for a worktree tab)
- The parent walk can list a kept sub-agent with its own pane under two tabs → fixed (walk stops at a terminal with its own pane; new invariant and unit test)
- The reason given for the score constants is wrong → fixed (bound stated as 33 points per query character; invariant test uses a long gate-passing query)
- The id label needs `.flex_none()` to keep the tab name truncating first → fixed (Design decisions name `flex_none` and the per-id children)
- RECIPE.md changes miss "Built from", "What you see" and "Done when" → fixed (Files that change names each section)
- Step 1 would fail for the missing helper, not the missing feature, and new panes could move `place()` → fixed (helpers first, `cwd` kept, default pane stays first, suite run before the first acceptance test)
- The label test cannot read `t117 · t2a3` as one string → fixed (Proof reads each label child and its recorded `text_color`)
