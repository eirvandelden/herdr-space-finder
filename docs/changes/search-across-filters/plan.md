# Plan: Search across filters

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-10). Type: feature. Delivery: autonomous. Codex: no.

## Problem

Etienne cannot search for a known tab without first leaving the opening filter. The finder opens on `blocked` whenever any tab is blocked, and a query only shows tabs under the current filter (`rows()` in `mods/space-finder/main.js` drops every tab outside `this.filter`, query or not). To find a tab he must open the finder, press `a`, press `/`, then type.

## Proposed outcome

With a query set, the finder shows every tab that matches it. The filter group (matches under the current filter) comes first. The other-filter group (matches outside the filter) follows below a divider row that reads `in other filters: N`. Open, `/`, type is enough to reach any tab.

## Affected users and systems

- Etienne and anyone who installs the mod by clone and symlink.
- `mods/space-finder/main.js`: `rows()`, `pickable()`, `render()`, and new exported helpers.
- Docs that describe the old rule: `README.md`, `RECIPE.md` (the herdr.dev gallery recipe), `CHANGELOG.md`, `GLOSSARY.md`, `AGENTS.md` (domain term list; `CLAUDE.md` is a symlink to it). `package.json` version.

## Constraints

- `rows()` stays the only function that returns rows. Key handling stays in `onKey()` (CLAUDE.md).
- `main.js` stays one file and imports only `herdr`, `gpui-kit`, `gpui-base`. Testable logic is exported from it. QuickJS runtime: no Node APIs, no `Object.groupBy`.
- Glossary terms apply: filter, query, filter mode, search mode, chip, tree, main checkout, worktree space, git answer, earlier fold.
- Esc in search keeps the query; a second Esc closes. `/` must still work on Dvorak.
- A git answer shown while the finder is open never changes; the cursor index never points at a moved row.
- Permissions: none needed. No package, system tool, migration or deploy file changes. Any later need is a stop-and-ask.

## In scope

- With a non-empty query and a filter other than `all`: the other-filter group below a divider row.
- A new row kind, the divider: label `in other filters: N` (N = tabs in the other-filter group), not pickable, not clickable.
- Each group builds its own trees. A space with matches in both groups shows its head in both. Worktree nesting works inside each group.
- Both groups order as a query orders today: best score, then blocked first, then space order; tabs inside a space by score.
- A refactor of `rows()` into a short pipeline (design B below), committed alone before the feature.
- Docs: README, RECIPE.md, GLOSSARY.md and the AGENTS.md term list (`Divider`, `Filter group`, `Other-filter group`; `Tree` now "ranked as one unit within a group"), a dated CHANGELOG 0.3.0 section, `package.json` version 0.3.0.

## Out of scope

- A new way into search mode: `/` stays the only one. No type-to-search, no second global key.
- Chip counts: unchanged.
- The earlier fold: unchanged (none while a query is set).
- Images: the README GIF, its stills and `preview.png` stay as they are.
- The signed tag `0.3.0` and the GitHub Release: Etienne makes them after the merge.
- Behaviour without a query: unchanged.

## Acceptance criteria

- Filter `blocked`, query `chk`: the blocked tab `checkout-fix` shows first; below the divider `in other filters: 2`, the plain tab `chk-notes` and then the idle tab `checkout` show under their spaces (best score first).
- Filter `blocked`, query `chk`, and no blocked tab matches: the divider is the first row, there is no "No blocked tabs" line, and the cursor is on the first tab below the divider. Enter goes to it.
- Filter `all`, query `chk`: one list, no divider.
- Any filter, query `zzz` that matches nothing: "No tabs match", no divider, then the new rows.
- Filter `blocked`, query `checkout`: space `space-finder` has a blocked tab and an idle tab that match. Its head shows above the blocked tab, and again below the divider above the idle tab.
- Filter `working`, query `dotfiles`: the main checkout `dotfiles` with its working tab is in the filter group; below the divider the worktree space `dotfiles-wt` with its blocked tab nests under a dimmed `dotfiles` head.
- Up and Down skip the divider; it never holds the cursor.
- Esc after a query keeps it, and a filter key (`b`, `d`) then only changes which matches sit above the divider; `a` removes the divider.
- No query: the list is exactly as today (filter applies, earlier fold, no divider).
- Chip counts with a query are as today: query matches per status, the same under every filter.

## Decisions

- Etienne wants to search for a known tab without first pressing `a` — today the flow is open finder, `a`, `/`, type. (brainstorm)
- While searching, tabs outside the current filter show too. (brainstorm)
- Matches outside the filter show as a separate group below the filter matches, after a divider row — keeps the filter useful as a priority; Etienne's own suggestion.
- Keep `/` as the only way into search mode — the grouping alone removes the `a` step, and `/` already works on Dvorak.
- Keep chip counts as today (query matches per status, before the filter) — already consistent, and they explain the split between the groups.
- Keep no earlier fold while a query is set, in both groups — a match is never hidden.
- When the filter group is empty, skip the none line and show the divider first — the divider already explains it.
- The divider reads `in other filters: N` — clearer than `other matches`, which does not say why they are separate.
- Repeat a space head in each group when a space has matches in both — every tab sits under its own space head, and each group reads on its own.
- Update the text docs and release 0.3.0 (package.json version, dated CHANGELOG section); keep the images — a visible behaviour change; gallery users should get it as a release.
- No extra permissions — the change is code, tests and docs only.
- Deliver autonomously without Codex — a contained one-file change, so a second model adds cost more than safety.
- Build design B, clearest structure (refactor commit, then feature commit) over design A, least change — rows() becomes a short pipeline a reader can follow.
- Add `Divider`, `Filter group` and `Other-filter group` to the glossary, and keep `Group` as the code name — code and glossary agree. This replaces the earlier choice of `Divider` only.

## Open questions

None.

## Design

### Domain terms

Existing: filter, query, filter mode, search mode, chip, tree, main checkout, worktree space, git answer, place, earlier fold.

New (agreed, written to `GLOSSARY.md` on acceptance):

- **Divider** — the row `in other filters: N` above the other-filter group; N counts its tabs; it cannot be picked.
- **Filter group** — the tabs that match the query and the filter; they show first.
- **Other-filter group** — the tabs that match the query but not the filter; they show below the divider, only when a query is set and the filter is not `all`.

Changed: **Tree** — "ranked as one unit within a group". A tree can now show in both groups, once per group.

Code: `Group = "filter" | "other"`. The local `groups` in `rows()` (one entry per space) becomes `found`, so "group" means only the two groups.

### Diagrams

Before:

```mermaid
classDiagram
  class SpaceFinder {
    mode
    filter
    query
    rows() Row[]
    onKey(e, cx)
    home() number
    go(r, cx)
    render()
  }
  class Row {
    head | ctx | earlier | none | new | space
  }
  SpaceFinder --> Row : rows() builds
  SpaceFinder ..> pickable : skips head and none
  SpaceFinder ..> score : ranks each tab
```

After:

```mermaid
classDiagram
  class SpaceFinder {
    rows() Row[]
    matches(q) found and counts
    onKey(e, cx)
    home() number
    render()
  }
  class Row {
    head | ctx | earlier | divider | none | new | space
  }
  class groupOf {
    groupOf(filter, query, status) Group or null
  }
  class nest {
    nest(found) Tree[]
  }
  class order {
    order(trees, query) Tree[]
  }
  SpaceFinder --> Row : rows() builds
  SpaceFinder ..> groupOf : matches() asks per tab
  SpaceFinder ..> nest : rows() calls per group
  SpaceFinder ..> order : rows() calls per group
  SpaceFinder ..> pickable : skips head, divider, none
```

```mermaid
sequenceDiagram
  participant R as rows()
  participant M as matches(q)
  participant G as groupOf
  participant N as nest
  participant O as order
  R ->> M : q
  M ->> G : filter, q, tab status
  M -->> R : found (ctxs tagged by group), counts
  R ->> N : found kept to "filter"
  N ->> O : trees
  O -->> R : filter group trees
  R ->> N : found kept to "other"
  N ->> O : trees
  O -->> R : other-filter group trees
  R ->> R : add trees, fold, divider, none, new, space
```

### Signatures

New typedefs at `main.js:48-59`:

```js
/** @typedef {"filter"|"other"} Group */
/** @typedef {{ w: SpaceInfo, ctx: TabInfo, mine: AgentInfo[], team: number, s: number, group: Group }} Match */
/** @typedef {{ w: SpaceInfo, index: number, g: GitAnswer, ctxs: Match[] }} Found  one space with its matches, best score first when a query is set */
/** @typedef {{ main: Found, kids: Found[], members: Found[], best: number, blocked: boolean, busy: boolean }} Tree */
// Row: ctx gains `group: Group`; new variant `{ kind: "divider", count: number }`.
```

Exported pure functions:

```js
/** The two-group rule: the group of a tab that matches the query.
 *  @param {Filter} filter @param {string} query  trimmed @param {string|null} status
 *  @returns {Group|null} "filter" when filter is all or status equals it; else "other" when query is set; else null */
export function groupOf(filter, query, status)

/** Nests each worktree space under the first main checkout of its [machine, repo]; both need a git answer.
 *  Keeps only trees with a match. Sets best, blocked and busy. Does not order.
 *  @param {Found[]} found @returns {Tree[]} */
export function nest(found)

/** A new array (`[...trees].sort(...)`, never `toSorted`: jsconfig targets ES2022 and QuickJS support is unchecked),
 *  input untouched. With a query: best score, then blocked first, then space index. Without: blocked first, then space index.
 *  @param {Tree[]} trees @param {string} query @returns {Tree[]} */
export function order(trees, query)

/** @param {Row[]} rows @returns {Row[]} rows other than "head", "divider" and "none" */
export function pickable(rows)  // changed
```

`SpaceFinder`:

```js
/** Every tab that matches the query, one Found for EVERY space in space order, also a space with no match (an empty
 *  ctxs keeps a main checkout available as a dimmed head above a matching worktree). Counts each match in the chip counts
 *  before groupOf; drops a tab whose group is null; computes the agent team only for kept tabs.
 *  @param {string} q trimmed query @returns {{ found: Found[], counts: Counts }} */
matches(q)

/** The ONE row-building function. Builds each group with nest then order. Adds the filter group's trees (without a
 *  query, quiet trees under the earlier fold); when the other-filter group has trees, a divider row and those trees;
 *  a "none" row only when both groups are empty; then the "new" and "space" rows.
 *  @returns {Row[] & { counts: Counts }} */
rows()
```

`rows()` body shape:

```js
const q = this.query.trim();
const { found, counts } = this.matches(q);
const forest = (group) => order(nest(found.map((f) => ({ ...f, ctxs: f.ctxs.filter((c) => c.group === group) }))), q);
const inFilter = forest("filter");
const others = forest("other");
// add(t) as today; busy/quiet split and earlier fold on inFilter only
if (others.length) { out.push({ kind: "divider", count: tabCount(others) }); others.forEach(add); }
if (!inFilter.length && !others.length) out.push({ kind: "none", filter: this.filter, query: q });
// new, space rows, counts as today
```

`tabCount(trees)` is module-private: the number of ctxs over all members.

`render()`: `H.divider = 35` (the earlier row's box). A `row()` branch for the divider: `mt(6) px(10) py(6) border_t(1) border_color(t.border) text_size(12) text_color(t.dim)`, id `sf-divider`, text `` `in other filters: ${r.count}` ``. No cursor, hover, click or selected style.

Unchanged: `onKey()`, `go()`, `home()` (it may now land below the divider, as agreed), `score()`, `worktree()`, `refresh()`, `learn()`, `init()`.

Not checked: JSDoc types are read by the editor (`jsconfig.json` checkJs); no type checker runs in the test suite or CI.

### Complexity

- `matches(q)`: S spaces × T tabs × (agent scan + `score`), as the loop today. With a query and a filter other than `all`, `teamOf` also runs for other-filter matches; without a query the cost is unchanged.
- `nest` runs twice, O(S) each with two Maps. `order` runs twice, O(S log S) each. `tabCount` is O(T).
- Host reads (`spaces()`, `agents()`, `terminals()`, `panes()`) run once per `rows()` call, as today. No new I/O, no new git call.

### Invariants

- Each tab shows at most once: `groupOf` returns one group per tab.
- A divider shows only when the query is set, the filter is not `all` and a match lies outside the filter: `groupOf` returns `"other"` only then, and `rows()` adds the divider only when `others.length`.
- The divider count equals the number of tab rows below it: `tabCount(others)` counts the trees it labels.
- A none row and a divider never show together: the none guard checks both groups.
- An earlier row and a divider never show together: the fold needs no query, the divider needs one.
- The cursor never rests on a divider: `pickable()`.
- Chip counts do not depend on the filter: `matches()` counts before `groupOf`.
- `rows()` is the only function that returns rows: `nest` and `order` return trees, `groupOf` a group.
- Without a query, rows are as today: the existing tests.

### Alternatives

- **A, least change** (rejected): split matches into `ctxs`/`rest` at line 190 and run the tree pipeline twice through a local `grow(pick)` closure. Smallest diff and closest to the picker, but the two-group rule lives only inside `rows()`, reachable only by integration tests, and the closure must key `kids`/`nested` on the original entry or nesting breaks silently.
- **B, clearest structure** (chosen): extract `matches`, `groupOf`, `nest`, `order`; refactor commit first, then the feature. Larger diff and three new exports, but `rows()` reads as a short pipeline.

## Design decisions

- The refactor lands as its own commit with no behaviour change: an interim `groupOf` returns only `"filter"` or `null`, and every existing test stays green. The feature commit then lets it return `"other"`.
- `H.divider = 35` copies the earlier row's box; it is checked by hand in herdr-app.
- The divider label has no plural form (`in other filters: 1`), as agreed.
- A tree's `blocked` and `busy` flags come from the whole space (`w.status`), as today, in both groups. A tree in the other-filter group therefore sorts as blocked when its space has a blocked tab, even when that tab sits in the filter group. This keeps the no-query order exactly as today; computing the flags per group would change the order under a filter without a query.
- The rewrite of the test at `test/space_finder.test.js:87` ("a status filter applies on top of the query") is an intended behaviour change, not a weakened test: the old rule is the one this change replaces. Its assertions become the new rule's assertions.

## Integration points

- herdr-app host API (`herdr`, `gpui-kit`, `gpui-base`): no new calls.
- `test/stubs/` and `test/helpers.js`: used as they are.
- herdr.dev gallery: reads `RECIPE.md`.

## Files that change

- `mods/space-finder/main.js` — refactor: `matches`, `groupOf`, `nest`, `order`, `groups` → `found`; feature: `groupOf` returns `"other"`, divider row variant, `pickable`, `H.divider`, divider branch in `render()`, doc comments, header comment lines 5-7.
- `test/space_finder.test.js` — rewrite the test at line 87 (step 3); add the integration tests in Proof and the `SpaceFinder#matches` unit tests.
- `test/pickable.test.js` — the divider is dropped.
- `test/group_of.test.js`, `test/nest.test.js`, `test/order.test.js` — new unit tests.
- `RECIPE.md` — the divider row description (35px); the none rule (line 22: only when both groups are empty); the opening note (line 40: a head, a divider and a "none" line cannot be picked); the search-and-order section (lines 66-70: the two groups, and a tree ranks as one unit within a group); the row heights note (line 108: divider 35px); a done-when line for the divider.
- `README.md` — replace "Esc keeps the query, so a filter narrows it further" with the new rule.
- `GLOSSARY.md` — the three new terms and the changed `Tree` (glossary commit on acceptance).
- `AGENTS.md` (`CLAUDE.md` links to it) — the domain term list gains divider, filter group, other-filter group (docs commit).
- `CHANGELOG.md` — a `0.3.0 - YYYY-MM-DD` section dated the day of the release commit, under Changed.
- `package.json`, `package-lock.json` — version 0.3.0.

## Order of work

1. Refactor commit, against the unchanged test suite (the line-87 test stays as it is and guards the refactor): add `matches`, `groupOf` (interim: `"filter"` or `null`), `nest`, `order`; rename `groups` → `found`. Add their unit tests that hold on the interim rule: the `nest` and `order` tests, the `SpaceFinder#matches` tests, and three `groupOf` tests (`all puts every tab in the filter group`, `a matching status is in the filter group`, `another status without a query is dropped`). `npm test` and `npm run lint` green. Commit.
2. Write the new acceptance test `a query shows tabs outside the filter below a divider` and the `groupOf` test `another status with a query is in the other-filter group`. Run them, watch them fail.
3. Feature: `groupOf` returns `"other"`; add the divider row, `pickable`, the `rows()` divider and none rules, the `render()` branch and `H.divider`. Rewrite the line-87 test to the new rule (intended behaviour change, see Design decisions). Add the remaining acceptance tests one by one, red then green. Commit.
4. `npm test`, `npm run lint`, `herdr-app check mods/space-finder`, each recorded with `delivery-evidence`.
5. Hand check, before any docs or release commit: the coordinator asks Etienne to relink the mod and check in herdr-app the divider height and look, that Up and Down skip it, that Esc in search does not close, and that `/` works on Dvorak. An agent cannot drive these. Etienne's answer is recorded with `delivery-evidence record --kind check`. If he cannot do it before the PR, the PR body lists it as a limitation and he checks it before `/finish`. A code fix from it lands here, before step 6.
6. Docs commit: README, RECIPE.md, AGENTS.md term list.
7. Release commit: CHANGELOG 0.3.0 and the package version.

## Risks

- The refactor touches nesting and order. A regression moves rows. The existing worktree and order tests guard it, and the refactor ships alone with green tests.
- `H.divider = 35` may not match the rendered height; the scroll math would then clip rows. Hand check in herdr-app.
- `home()` may land below the divider on a long list; `render()` keeps the selected row in view. Hand check once.
- Rejected: type-to-search and a second global key (mode surprise, an unverified API); ignoring the filter with a query (the filter would lose its use).

## Proof

- Filter `blocked`, query `chk`: filter group first, divider with count, other matches below → `test/space_finder.test.js` `a query shows tabs outside the filter below a divider`
- Empty filter group: divider first, no none row, cursor on the first tab below it, Enter goes there → `test/space_finder.test.js` `an empty filter group starts with the divider`
- Filter `all` with a query: no divider → `test/space_finder.test.js` `the all filter never shows a divider`
- Nothing matches: "No tabs match", no divider → `test/space_finder.test.js` `nothing matches says No tabs match and shows no divider`
- A space with matches in both groups shows its head twice → `test/space_finder.test.js` `a space with matches in both groups shows its head in each`
- Worktree nesting inside the other-filter group → `test/space_finder.test.js` `a worktree space nests inside the other-filter group`
- Up and Down skip the divider → `test/space_finder.test.js` `the divider renders its count and Up and Down skip it`
- Esc keeps the query; `b` and `d` move matches across the divider, `a` removes it → `test/space_finder.test.js` `a query shows tabs outside the filter below a divider` (presses Esc, then `a`, `d` and `b`)
- No query: unchanged → existing tests in `test/space_finder.test.js` (`opens on the blocked filter…` gains: no divider row; `quiet spaces fold under earlier…`)
- Chip counts with a query equal across filters → `test/space_finder.test.js` `chip counts stay the same with a query and a filter`
- Invariant: each tab shows once and a divider needs a query and a filter other than all, enforced by `groupOf` → `test/group_of.test.js` truth table
- Invariant: the cursor never rests on a divider, enforced by `pickable` → `test/pickable.test.js` `drops head, divider and none rows`
- Divider height and look, Esc in search, `/` on Dvorak → check: Etienne, by hand in herdr-app after relinking the mod (order of work step 5)
- The mod loads → check: `herdr-app check mods/space-finder`

Per changed file, the unit tests expected:

- `mods/space-finder/main.js` `groupOf`: `all puts every tab in the filter group`, `a matching status is in the filter group`, `another status with a query is in the other-filter group`, `another status without a query is dropped`.
- `mods/space-finder/main.js` `nest`: `a worktree space nests under its main checkout`, `a kid without a main answer stays flat`, `a main without matches stays above a matching kid`, `drops trees without matches`.
- `mods/space-finder/main.js` `order`: `with a query best score first, then blocked, then index`, `without a query blocked first, then index`, `leaves its input unchanged`.
- `mods/space-finder/main.js` `SpaceFinder#matches`: `tags each match with its group`, `counts matches before the group`.
- `mods/space-finder/main.js` `pickable`: `drops head, divider and none rows`.

Test setup: the existing `addSpace`, `open`, `press`, `gitAnswer` and `worktreePair` helpers; unit tests build plain `Found` and `Tree` objects.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (Claude, claude -p --model opus --permission-mode plan)

- The order of work rewrote the line-87 test before the refactor, so the refactor ran without the only test that covers a query and a filter together → fixed (Order of work: the refactor is step 1 against the unchanged suite; the line-87 rewrite moves to step 3 and Design decisions marks it as an intended behaviour change)
- The groupOf unit tests were split across commits without saying how → fixed (step 1 names the three tests that hold on the interim rule; step 2 adds the fourth and watches it fail)
- Acceptance criterion 1 listed checkout before chk-notes, but chk-notes scores higher → fixed (criterion now lists chk-notes, then checkout, best score first)
- The hand check came after the docs and release commits, so a code fix from it would make evidence stale → fixed (hand check is step 5, before the docs and release commits)
- The plan did not say who does the hand check in autonomous delivery → fixed (step 5 and the Proof line name Etienne; if not done before the PR it is a PR limitation checked before /finish)
- matches(q) did not say that a space with no match still yields a Found → fixed (signature says one Found for every space, also with no match)
- The SpaceFinder#matches unit tests had no test file → fixed (Files that change names test/space_finder.test.js for them)
- The Tree definition "ranks as one unit" no longer holds when a tree shows in both groups → fixed (Domain terms and In scope change Tree to "ranked as one unit within a group"; GLOSSARY.md and RECIPE.md line 70 get it)
- The RECIPE.md list missed the row heights note and the pick note → fixed (Files that change names lines 22, 40, 66-70 and 108)
- CLAUDE.md is a symlink to AGENTS.md → fixed (AGENTS.md is named as the file to edit)
- order() could use toSorted, which ES2022 and QuickJS may lack → fixed (signature specifies a spread copy and sort, never toSorted)
- A tree's blocked flag comes from the whole space, so an other-filter tree can sort as blocked by a tab in the filter group → fixed (Design decisions states the rule is kept as today, with the reason: the no-query order stays exactly as today)
- The Proof covered only Down and only the a and d keys → fixed (test names cover Up and Down; the acceptance test presses a, d and b; the criterion names b and d)
