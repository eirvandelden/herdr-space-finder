# Plan: A search hides weak matches under a strong one

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-20). Type: bugfix. Delivery: autonomous. Codex: no.

## Problem

In search mode, Etienne typed the query `space` to find the space "Herdr SpaceFinder" and could not find it. The query `herdr space` found it.

Cause, measured against the live window and reproduced with the test stubs:

- `score()` in `mods/space-finder/main.js` is a subsequence match. `matches()` scores the text `folder name + space name + tab label + named tab name + agent program names`. The folder name "MySetup" gives `s` and `p`, and "Claude Code" gives `a`, `c` and `e`. So almost every tab in the MySetup folder matches `space` weakly (scores 30 to 58).
- Strong matches score 118: "semicolon-space-key", the Dotfiles worktree space "herdr-space-finder-0-5-1" and every tab of "Herdr SpaceFinder".
- `order()` ranks a tree by its best member. The Dotfiles tree holds "herdr-space-finder-0-5-1" (118). It ties with "Herdr SpaceFinder" (118) and wins by sidebar position. So the whole Dotfiles tree shows first, with 7 weak main-checkout tabs and 5 weak worktree spaces.
- The popup list is at most 320 px high (`render()`, `Math.min(320, ...)`), about 10 rows. "Herdr SpaceFinder" sits at about row 25, out of sight.
- `herdr space` works because its space character matches the space in "Herdr SpaceFinder" consecutively, which outscores the `-` in "herdr-space-finder-0-5-1".

## Proposed outcome

With a query, the finder hides a weak match: a tab whose fuzzy score is under half the best fuzzy score of the query. Then `space` shows "Herdr SpaceFinder" in the first rows, and the scattered MySetup matches do not show.

## Affected users and systems

- Etienne and anyone who installs the mod, in search mode.
- `matches()` in `mods/space-finder/main.js`, and through it `rows()` and the chip counts.
- `README.md`, `RECIPE.md`, `CHANGELOG.md`, `GLOSSARY.md` and the comments in `main.js`, which say that every tab that matches shows.

## Constraints

- No new dependencies, no system tools, no migrations, no deploy files. The change needs no permissions, and none were approved.
- Abbreviation queries keep working: `test/space_finder.test.js` types `sfm` and expects both `sfm` and `main`.
- QuickJS runtime: no Node APIs, no newer built-ins. `main.js` stays one file and exports its testable logic.
- `rows()` stays the only row-building function (CLAUDE.md).
- Bug fix rule: the regression test comes first and fails before the fix.
- No existing test changes. A prototype of this design keeps all 155 existing tests green.

## In scope

- The cutoff: with a query, hide a tab that has no terminal id match and whose fuzzy score times 2 is under the best fuzzy score.
- The best fuzzy score spans every matching tab of both groups (filter group and other-filter group).
- Chip counts count only the tabs that the cutoff keeps.
- Text that says every match shows: the header comment and the `rows()` doc comment in `main.js`, `README.md`, `RECIPE.md` (Search and order, Done when), and the definitions of **Filter group** and **Other-filter group** in `GLOSSARY.md`.
- `CHANGELOG.md` and `package.json`: release 0.6.0 with a Changed entry.

## Out of scope

- `score()` itself: its points, its text, and which fields join the fuzzy text.
- Fix B, scoring the folder name on its own (rejected, see Decisions).
- Tree ranking and nesting rules: a worktree space still nests under its main checkout, and a tree still ranks by its best member.
- The popup height and scrolling.
- An empty query: nothing changes.
- The new glossary term "Weak match" and its place in the `AGENTS.md` term list: the accepting session adds both in the glossary commit, as the plan skill says.

## Acceptance criteria

The first three criteria use this case, with the filter `all` (no tab is blocked):

- Folder "MySetup" holds the main checkout "Dotfiles" (place `/work/dotfiles`; tabs "Claude Code" idle, "notes", "codex-agent" idle with the agent `codex`).
- Its worktree spaces are "herdr-space-finder-0-5-1" (place `/work/hsf`; tab "Claude Code" idle) and "swap-sidebar-leader-key" (place `/work/swap`; tab "Claude Code" idle).
- Outside any folder: "Herdr SpaceFinder" (tabs "main" idle, "tests") and "semicolon-space-key" (tab "shell").

Criteria:

- The query `space` shows exactly: folder MySetup; Dotfiles dimmed; the worktree "herdr-space-finder-0-5-1" with "Claude Code"; "Herdr SpaceFinder" with "main" and "tests"; "semicolon-space-key" with "shell". The Dotfiles tabs and "swap-sidebar-leader-key" do not show. Today they do.
- In that case, the `a all` chip reads 4 and the `i idle` chip reads 2, not 7 and 5: a chip never counts a tab the list hides.
- A one-letter query hides no match: in that case, `s` shows all 8 tabs, also the three Dotfiles tabs whose `s` is mid-word (score 10 against a best of 18).
- With a blocked tab "Claude Code" in "Dotfiles" (folder MySetup) and an idle tab "main" in "Herdr SpaceFinder", the finder opens on the filter `blocked`. The query `space` then shows the divider `in other filters: 1` first, then "Herdr SpaceFinder" with "main". The weak blocked tab does not show, and the `b blocked` chip reads 0. Today the blocked tab shows above the divider and the chip reads 1.
- An abbreviation stays next to a literal match: with a space "Herdr SpaceFinder" (tab "main") and a space "other" (tab "hsfm"), the query `hsfm` shows "hsfm" first and "main" second (scores 93 and 49).
- A terminal id query still lists fuzzy matches below the id match: `t117` shows "build" (terminal t117) and then "t117-notes", as today.
- `sfm` still finds both "sfm" and the "main" tab of "space-finder", as today.

## Flagged concerns

- Etienne's decision says "hide a tab whose score is under half of the best score". In the code a tab's score `s` is the larger of its fuzzy score and its terminal id score (100000 or 200000). Read literally, an id query then hides every fuzzy match, and 4 existing tests break (Alternatives, item 4). Those tests encode agreed behaviour: an id match ranks above the fuzzy matches, and the fuzzy matches still show. Side chosen: the cutoff reads the fuzzy score only, and a terminal id match is never hidden. Etienne confirms this side when he accepts the plan; if he picks the literal reading, the 4 tests change and the plan needs a new round.

## Decisions

- Fix A: with a query, hide a tab whose score is under half of the best score — Etienne chose this over scoring the folder name on its own (fix B), because it is generic and also cuts scattered matches that do not involve the folder name.
- Deliver autonomously without Codex — Etienne's answer to the delivery question.
- Keep the domain rule that a worktree space nests under its main checkout, and keep tree ranking — Etienne rejected changing them in the brainstorm.

## Open questions

None.

## Design

### Domain terms

- Existing terms used: query, search mode, tab label, terminal id, chip, filter group, other-filter group, folder, tree, main checkout, worktree space.
- New term, proposed: **Weak match** — a tab that matches the query, has no terminal id match, and whose fuzzy score is under half the best fuzzy score of the query; the finder hides it. Etienne agrees it with the plan; the accepting session writes it to `GLOSSARY.md` and the `AGENTS.md` term list.
- Changed definitions: **Filter group** becomes "the tabs that match the query and the filter, without weak matches"; **Other-filter group** becomes "the tabs that match the query but not the filter, without weak matches, ...".

### Diagrams

Before: `matches()` decides each tab alone.

```mermaid
sequenceDiagram
  rows ->> matches: matches(q)
  loop each space, each tab
    matches ->> score: fuzzy text
    matches ->> idMatch: each terminal id
    matches ->> matches: no match: skip; else count in chips, groupOf, push Match
  end
  matches -->> rows: found, counts
```

After: `matches()` collects candidates per space first, then `strong()` decides against the best score of all of them.

```mermaid
sequenceDiagram
  rows ->> matches: matches(q)
  loop each space, each tab
    matches ->> score: fuzzy text
    matches ->> idMatch: each terminal id
    matches ->> matches: no match: skip; else add candidate to this space's list
  end
  matches ->> strong: strong(all lists, flattened once)
  strong -->> matches: kept candidates, same order
  loop each space, each candidate in kept
    matches ->> matches: count in chips, groupOf, push Match
  end
  matches -->> rows: found, counts
```

### Signatures

```js
/** The cutoff for a query: a candidate stays when it has a terminal id match, or when its fuzzy score is at least
 *  half the best fuzzy score of all candidates. Exactly half stays. With an empty query every score is 0, so all stay.
 * @template {{ fuzzy: number|null, id: number|null }} T
 * @param {T[]} candidates every tab that matches, from both groups; fuzzy from score(), id the best idMatch() or null
 * @returns {T[]} a new array in input order; the input is not changed */
export function strong(candidates) {}
```

- `strong()` goes next to `groupOf()`. Body: `best` is the largest `fuzzy ?? 0` (0 for an empty list); keep a candidate when `id !== null || (fuzzy ?? 0) * 2 >= best`.
- `matches(q)` keeps its signature and its return shape. First pass: `base.map` gives each space its own candidate list. Per tab it computes `label`, `fuzzy`, `terms`, `scored` and the best id hit exactly as today, skips a tab with no fuzzy and no id match, and adds `{ ctx, label, mine, terms, scored, best, fuzzy, id }`, where `id` is `best?.id ?? null`. Then `const kept = new Set(strong(lists.flat()))`, once. Second pass: per space, for each candidate of its own list that `kept` holds, today's work: `counts`, `groupOf`, the agent team, the push into `ctxs`, then the sort by `s`. Every space still gets a Found, also with an empty `ctxs`. The second pass makes no host call: `agents()`, `terminals()` and `panes()` are each read once, before the first pass.
- The doc comment of `matches()` says that it hides weak matches before it counts them. The doc comment of `rows()` says that chip counts count the tabs that match the query without weak matches. The header comment of `main.js` no longer says "every match shows".
- The `Match` typedef and the code of `rows()` do not change.

Not checked: JavaScript mod, JSDoc types only (no Steep, no RBS).

### Complexity

- One pass over the T matching tabs for `best`, one for the filter, a Set of T entries, and one Set lookup per candidate in the second pass: O(T).
- `score()` and `idMatch()` still run once per tab. No new host call.

### Invariants

- With a query, every tab row has a terminal id match or a fuzzy score of at least half the best. `strong()` enforces this.
- The best fuzzy match always stays, so the cutoff never empties both groups when a tab matches. `strong()` enforces this.
- A terminal id match is never hidden. `strong()` enforces this.
- An empty query hides nothing. `strong()` enforces this through `best === 0`.
- The best score spans both groups, because `strong()` runs before `groupOf()`.
- Chip counts equal the kept tabs, before the filter, because `matches()` counts after `strong()`.
- `matches()` reads `agents()`, `terminals()` and `panes()` once each.

### Alternatives

1. Chosen: an exported pure `strong(candidates)` on a flat candidate list, called from a two-pass `matches()`. The rule has its own unit tests without herdr stubs, and a later ratio change touches one function.
2. Rejected: the smallest diff. `matches()` keeps one loop, records each match in a parallel `seen` array, and filters `found` and the counts with a closure before it returns. About 8 changed lines, but the rule has no unit test of its own, and `seen` and `ctxs` duplicate their bookkeeping.
3. Rejected: `strong(found)` on `Found[]`. The loop keeps null-group Matches in `ctxs` for a short time, then `matches()` must collect, cut, count and drop in a fixed order. It couples the rule to the Found shape and to the null-group subtlety of the no-query case.
4. Rejected, from the brainstorm defaults: cut on the combined score (fuzzy or id). An id score then hides every fuzzy match. A prototype showed that this breaks 4 existing tests: "typing a terminal id puts its tab above fuzzy matches", "a terminal id prefix lists its tabs, the exact id first", "a terminal id in a worktree space ranks its whole tree first" and "a terminal id query puts its tab first under its folder".

## Design decisions

- The cutoff uses the fuzzy score only, and a terminal id match always stays (Flagged concerns). This replaces the brainstorm default that cut on the combined score.
- Brainstorm defaults kept: the best score spans both groups and is computed in `matches()`; exactly half stays; an empty query hides nothing; chip counts count only kept tabs.
- The brainstorm's open question, whether half is the right ratio for short queries, is settled by measurement. A one-letter query scores each hit 10 (mid-word) or 18 (word start), and 10 is more than half of 18, so a one-letter query never hides a match. A two-letter query hides only a scattered pair when a consecutive pair exists: with `sp`, a consecutive pair scores 43 and "swap-sidebar-leader-key" 26, which stays. With `sf`, the best is 31 and "Herdr SpaceFinder" scores 24, which stays.
- Release 0.6.0 with a "Changed" entry, not 0.5.2 "Fixed". Release 0.3.0 documented "A search shows every tab that matches" under Changed; this change reverses that, and it changes the chip counts. Keep a Changelog puts a change to existing behaviour under Changed, and a pre-1.0 behaviour change takes a minor version.

## Integration points

- `score()` and `idMatch()`: called as today, unchanged.
- `rows()`: reads `found` and `counts` from `matches()`, code unchanged.
- The chip row in `render()`: reads `rows.counts`, unchanged.

## Files that change

- `mods/space-finder/main.js` — add the exported `strong()` next to `groupOf()`; make `matches()` two-pass around it; update the header comment and the doc comments of `matches()` and `rows()`.
- `test/strong.test.js` — new: unit tests of `strong()`.
- `test/space_finder_folders.test.js` — the regression test of the reported case, its chip count test, the cross-group test and the one-letter guard test (all need `addFolders`).
- `test/space_finder.test.js` — the abbreviation guard test and the host-read test.
- `README.md` — the Fuzzy search line: weak matches are hidden.
- `RECIPE.md` — "Search and order": the chip count line and the "Every tab that matches shows" line describe the cutoff. "Done when": one line for `space` and the weak MySetup matches.
- `GLOSSARY.md` — the definitions of **Filter group** and **Other-filter group** leave out weak matches.
- `CHANGELOG.md` — section 0.6.0 with a Changed entry: weak matches are hidden, and chips do not count them.
- `package.json` — version 0.6.0.

## Order of work

1. Write the regression test `a weak folder-name match hides under a strong space match` in `test/space_finder_folders.test.js`. Run it and watch it fail: today the shape also holds Dotfiles' "codex-agent" and "Claude Code" and the worktree "swap-sidebar-leader-key".
2. Write `chip counts leave out hidden weak matches` and `a strong match below the divider hides a weak match above it` in the same file. Run them and watch them fail (today: `all` 7 and `idle` 5; the blocked tab shows above the divider and `blocked` is 1).
3. Write `test/strong.test.js`. Run it and watch it fail: `strong` is not exported.
4. Add `strong()` to `main.js`. Run `test/strong.test.js` until green.
5. Make `matches()` two-pass around `strong()`. Run the three tests of steps 1 and 2 until green, then the full suite.
6. Add the guard tests `a one-letter query hides no match` (`test/space_finder_folders.test.js`), `an abbreviation stays next to a literal match` and `matches reads agents and panes once` (`test/space_finder.test.js`). Each passes before and after the fix; each guards behaviour the fix must keep.
7. Update the comments in `main.js`, then `README.md`, `RECIPE.md`, `GLOSSARY.md`, `CHANGELOG.md` and `package.json`.
8. Run `npm run lint`, `npm test` and `herdr-app check mods/space-finder`. Then check by hand in herdr-app: relink or restart, open the finder, type `/space`, see "Herdr SpaceFinder" among the visible rows, and see that the MySetup folder shows the Dotfiles main checkout only as a dimmed head, with none of its own tabs.

## Risks

- A real tab can sit close to the cut. In the live window the weak matches scored up to 58, and the cut for `space` is 59. A small change in a tab's text (one more word start) can keep such a tab on screen. The manual check in step 8 confirms the live case.
- Long abbreviations lose ground to literal matches. An abbreviation gains about 10 points per extra letter, a literal run about 25. Measured: `hsfm` scores 49 on "Herdr SpaceFinder main" against 93 for a tab "hsfm" (5 points above the cut of 46.5); `hsf` scores 37 against 68 (3 points above 34). With 5 or more letters, an abbreviation falls under half of a near-literal match and is hidden. The guard test with `hsfm` makes a later ratio change show this.
- A real query with one very strong match may hide a tab Etienne wants. The ratio is Etienne's decision; a later change touches only `strong()`.
- A worktree space whose tabs are all hidden no longer shows its head; a main checkout whose tabs are all hidden still shows dimmed above a kept worktree, as today. Both follow from `rows()` and `nest()` and need no change.

## Proof

- The reported case shows "Herdr SpaceFinder" and hides the weak MySetup matches → `test/space_finder_folders.test.js` `a weak folder-name match hides under a strong space match`
- A chip never counts a hidden tab → `test/space_finder_folders.test.js` `chip counts leave out hidden weak matches`
- The best score spans both groups → `test/space_finder_folders.test.js` `a strong match below the divider hides a weak match above it`
- A one-letter query hides no match → `test/space_finder_folders.test.js` `a one-letter query hides no match`
- An abbreviation stays next to a literal match → `test/space_finder.test.js` `an abbreviation stays next to a literal match`
- A terminal id query still lists fuzzy matches → `test/space_finder.test.js` `typing a terminal id puts its tab above fuzzy matches` (existing, unchanged)
- `sfm` still finds both tabs → `test/space_finder.test.js` `search finds a tab by subsequence and ranks the closest first` (existing, unchanged)
- Invariant: exactly half stays, enforced by `strong()` → `test/strong.test.js` `keeps a tab at exactly half the best`
- Invariant: a terminal id match is never hidden, enforced by `strong()` → `test/strong.test.js` `keeps a terminal id match with a weak fuzzy score`
- Invariant: an empty query hides nothing, enforced by `strong()` → `test/strong.test.js` `hides nothing when every score is 0`
- Invariant: `matches()` reads each host list once, enforced by `matches()` → `test/space_finder.test.js` `matches reads agents and panes once` and `matches reads the terminal list once` (existing, unchanged)
- The mod still loads → check: `herdr-app check mods/space-finder`
- The live window shows "Herdr SpaceFinder" for `space` and hides the Dotfiles main checkout's tabs → check: step 8 of Order of work, by hand in herdr-app

Per changed file, the unit tests expected:

- `mods/space-finder/main.js` (`test/strong.test.js`): `strong keeps a tab at exactly half the best`, `strong hides a tab under half the best`, `strong keeps a terminal id match with a weak fuzzy score`, `strong keeps an id-only tab with no fuzzy score`, `strong hides nothing when every score is 0`, `strong returns an empty list for no candidates`, `strong keeps the input order and leaves the input untouched`.

Test setup: the stubs and helpers in `test/helpers.js` as they are. The reported case uses `addSpace` with the `folder` paths of the acceptance criteria (no `lead`: a named tab "Claude Code" already has that label), `gitAnswer({ cwd: "/work/dotfiles" })`, `gitAnswer` for `/work/hsf` and `/work/swap` with `common: "/work/dotfiles/.git"`, and `addFolders(null, [{ id: "fs", name: "MySetup", color: null, match: "" }], { s1: "fs" })`. The host-read test wraps `fixture.agents` and `fixture.panes` in counting getters, as the existing terminal-list test does. `strong()` gets plain objects `{ fuzzy, id }`.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (Claude)

- The cutoff on the fuzzy score only departs from the literal decision text, yet Open questions says None → fixed (a Flagged concerns section names the conflict and the chosen side; Etienne confirms it at acceptance; the report carries it as a decision needed)
- Long abbreviations can fall under half of a literal match, and only the 3-letter `sfm` is guarded → fixed (a Risk with the measured margins; guard test `an abbreviation stays next to a literal match` with `hsfm`, 49 against 93)
- The live weak matches reach 58 against a cut of 59 → fixed (a Risk names the margin; the manual check in step 8 confirms the Dotfiles main checkout's tabs are hidden, not only that "Herdr SpaceFinder" shows)
- The header comment and `rows()` doc comment in `main.js`, the glossary definitions of the two groups, the `AGENTS.md` term list and RECIPE's Done when go stale → fixed (all in Files that change and In scope; the `AGENTS.md` term list goes with the glossary commit at acceptance)
- The CHANGELOG entry type and version are arguable, as 0.3.0 documented "every tab that matches shows" under Changed → fixed (release 0.6.0 with a Changed entry, reason in Design decisions)
- The test fixture leaves out the worktrees' tabs and places, and the counts depend on them → fixed (the acceptance criteria give every tab, status and place; no `lead`; the counts were measured on exactly this fixture, before and after)
- The cross-group test needs `addFolders`, which `test/space_finder.test.js` does not import → fixed (it and the one-letter guard test move to `test/space_finder_folders.test.js`)
- The second pass can filter the whole candidate list per space, and only terminal reads are tested → fixed (candidates are kept per space and flattened once for the cutoff function; new guard test `matches reads agents and panes once`)
