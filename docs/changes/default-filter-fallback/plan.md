# Plan: The finder opens on done when nothing is blocked

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-20). Type: feature. Delivery: autonomous. Codex: no.

## Problem

When no tab is blocked, the finder opens on `all`. A done tab is the next thing that needs Etienne, but he must press `d` to see only the done tabs. Today `init()` in `mods/space-finder/main.js:364` knows only two outcomes: `blocked` when any tab is blocked, else `all`.

## Proposed outcome

The finder opens on the filter that needs attention first: `blocked` when any tab is blocked; else `done` when any tab is done; else `all`. The cursor follows the existing first-cursor rule unchanged. The docs, the changelog and the version say the new order, released as 0.6.0.

## Affected users and systems

- Etienne and anyone who installs the mod by clone and symlink, or builds it from `RECIPE.md`.
- `mods/space-finder/main.js` (`SpaceFinder#init`), its tests, `README.md`, `RECIPE.md`, `GLOSSARY.md`, `CHANGELOG.md`, `package.json`.

## Constraints

- `main.js` stays one file and imports only `herdr`, `gpui-kit`, `gpui-base`. QuickJS runtime: no Node APIs, no newer built-ins.
- `npm test` and `npm run lint` stay green. `herdr-app check mods/space-finder` runs locally in lefthook pre-push.
- Keep a Changelog format, semantic versioning.
- Permissions: the change needs no new dependency, no system tool, no migration and no deploy file.

## In scope

- The opening-filter rule: `blocked`, else `done`, else `all`.
- The integration tests in `test/space_finder.test.js` for the three openings.
- `README.md` line 7, `RECIPE.md` lines 3, 41 and 126: the new order.
- `GLOSSARY.md`: the term "Opening filter", in the glossary commit after acceptance. `RECIPE.md:42` already says "the opening filter".
- `CHANGELOG.md`: a `0.6.0` section under `Changed`. `package.json`: version `0.6.0`, as the 0.5.0 and 0.5.1 releases did.

## Out of scope

- The first-cursor rule in `render()` (`main.js:618`): unchanged.
- Opening on `working` or `idle`: the fallback stops at `done`, then `all`.
- Which tabs count: every space from `spaces()`, on every connected machine, as today.
- Remembering the last filter between openings.
- Tagging and publishing the GitHub Release: Etienne does that after merge.
- `package-lock.json`: its version says `0.4.0`, a drift from earlier releases. A separate chore fixes it.

## Acceptance criteria

- With one blocked tab and one done tab, the finder opens on `blocked`, and the cursor rests on the current tab when it is blocked.
- With no blocked tab and one done tab, the finder opens on `done` and shows only the done tab.
- With no blocked tab, a done tab, and the current tab done, the cursor rests on the current tab.
- With no blocked tab, a done tab elsewhere, and the current tab idle, the cursor rests on the first done tab.
- With no blocked and no done tab, the finder opens on `all` with the cursor on the current tab.
- A done tab on a connected machine (`vps`) and none here opens the finder on `done`.
- The README, the recipe and the changelog say: blocked first, then done, then all.

## Decisions

- The finder opens on `blocked` when any tab is blocked; else on `done` when any tab is done; else on `all`. — Etienne's request: done tabs need attention next after blocked ones.
- Keep the current-tab cursor rule: the cursor goes to the current tab when the done filter shows it, else the first done tab. — one cursor rule for every filter, no extra code.
- Count every space on every connected machine, as the blocked check does today. — the opening filter always agrees with the chip counts.
- Release 0.6.0 in this branch, under `Changed`. — a changed default behaviour ships as a minor release, as 0.3.0 (only `Changed`) did.
- Deliver autonomously without Codex. — a fresh Claude critiques the plan; Claude alone reviews the code.
- Design A: an exported pure `openingFilter(ws)` that `init()` calls. — the rule gets unit tests and follows the `groupOf` pattern.
- Add the glossary term "Opening filter". — code, tests and docs share one name for the rule.
- Accept the risk that a done tab keeps the finder opening on done until it is visited. — working tabs stay one key (`w` or `a`) away.

## Open questions

None.

## Design

### Domain terms

- **Filter**, **chip**, **filter mode**, **query**: from `GLOSSARY.md`.
- **Opening filter** (new, agreed): the filter the finder opens on: `blocked` when any tab is blocked, else `done` when any tab is done, else `all`. Goes into `GLOSSARY.md` after acceptance.

### Diagrams

Before:

```mermaid
sequenceDiagram
  participant F as SpaceFinder.init
  participant H as herdr
  F ->> H: spaces()
  H -->> F: SpaceInfo[] (every machine)
  Note over F: filter = some tab blocked ? "blocked" : "all"
```

After:

```mermaid
sequenceDiagram
  participant F as SpaceFinder.init
  participant H as herdr
  participant O as openingFilter
  F ->> H: spaces()
  H -->> F: SpaceInfo[] (every machine)
  F ->> O: openingFilter(ws)
  O -->> F: "blocked" | "done" | "all"
  Note over F: render(): first cursor = current tab if shown, else home() (unchanged)
```

### Signatures

`mods/space-finder/main.js`, a new export directly after `groupOf` (near line 266):

```js
/** The opening filter: the first of blocked, then done, that some tab in ws has; else all.
 *  Counts every tab of every space given, whatever its machine.
 * @param {SpaceInfo[]} ws spaces(), read once by the caller @returns {Filter} */
export function openingFilter(ws) {
  const seen = new Set(ws.flatMap((w) => w.tabs.map((c) => c.status)));
  return ["blocked", "done"].find((f) => seen.has(f)) ?? "all";
}
```

`SpaceFinder#init` (line 364) becomes `this.filter = openingFilter(spaces());`. Its doc comment (line 359) says "filter: openingFilter(spaces())" instead of "filter blocked when any tab is blocked, else all". No other method changes.

Checked by: `npm run lint` and JSDoc types. Not checked by Steep: this is a JavaScript project.

### Complexity

One pass over all T tabs on every machine, once per open, then at most two Set lookups. Today's `some` stops at the first blocked tab; the new pass does not. At finder size this does not matter. No git call, no host call besides the existing `spaces()`.

### Invariants

- The opening filter is `blocked` whenever any tab is blocked, also when a done tab exists. Enforced by the list order in `openingFilter`.
- The opening filter is `done` only when no tab is blocked and some tab is done. Enforced in `openingFilter`.
- The opening filter is never `working` or `idle`. Enforced by the list `["blocked", "done"]`.
- A tab on another machine counts. Enforced by `init()` passing all of `spaces()` and `openingFilter` ignoring `machine`.
- `openingFilter` is pure: it reads only `ws`.

### Alternatives

- Design B, inline in `init()`: the smallest diff, but the rule is testable only through `open()` and host stubs. Rejected for no unit tests of the rule.
- A module constant `OPENING_ORDER`: adds a second name and hints at configuration nobody asked for. Rejected as over-built. The inline list `["blocked", "done"]` reads like the rule.

## Design decisions

- `openingFilter` takes `SpaceInfo[]`, not a flat status list, so `init()` stays one line. It couples weakly to `SpaceInfo`'s `tabs[].status` shape, as other helpers in `main.js` already do.
- `flatMap` already runs in `main.js` (`folderBlocks`), so QuickJS supports it.

## Integration points

- herdr `spaces()`: read once in `init()`, as today.
- `render()` first-cursor rule (`main.js:618`): unchanged, but now applies to a `done` opening too.

## Files that change

- `mods/space-finder/main.js` — new export `openingFilter`; `init()` calls it; doc comment updated.
- `test/opening_filter.test.js` — new unit test file.
- `test/space_finder.test.js` — the "opens on all" test changes its fixture; new done and other-machine tests.
- `README.md` — line 7: blocked, then done, then all.
- `RECIPE.md` — lines 3, 41, 126: the new order.
- `GLOSSARY.md` — the "Opening filter" term (glossary commit after acceptance).
- `CHANGELOG.md` — `## 0.6.0 - <date>` with `### Changed`.
- `package.json` — version `0.6.0`.

## Order of work

1. Add the integration test "opens on the done filter with the cursor on the first done tab when nothing is blocked" in `test/space_finder.test.js`. Run it; watch it fail (filter is `all`).
2. Give `threeSpaces` a `done` option, default `true`: `threeSpaces({ blocked, done = true })`. Space `s2` tab `main` is `done` when `done` is true, else it has no status. The blocked test keeps `threeSpaces({ blocked: true })`, so its fixture still holds a done tab. The new done test calls `threeSpaces({ blocked: false })`. Rename "opens on all ..." to "... when nothing is blocked or done" and call `threeSpaces({ blocked: false, done: false })`.
3. Add `test/opening_filter.test.js`; watch it fail (no export).
4. Add `openingFilter` and call it from `init()`; update the doc comment. Run the narrow tests, then `npm test` and `npm run lint`.
5. Add the other-machine integration test and the current-tab-done test; run them green.
6. Update `README.md`, `RECIPE.md`, `CHANGELOG.md` (0.6.0, Changed) and `package.json` (0.6.0).
7. Run `herdr-app check mods/space-finder`. Check by hand in herdr-app: with a done tab and no blocked tab, the finder opens on `done`.

## Risks

- A done tab stays done until someone visits it. While one exists, the finder opens on `done`, and working tabs are one key (`w` or `a`) away. Etienne accepted this risk (see Decisions).
- The stub tests cannot prove host behaviour; the manual check in step 7 covers the real open.
- `package-lock.json` stays at `0.4.0` (existing drift, out of scope).

## Proof

- With a blocked and a done tab, the finder opens on `blocked`, cursor on the current blocked tab → `test/space_finder.test.js` `opens on the blocked filter with the cursor on the blocked tab` (existing; its fixture already holds a done tab).
- With no blocked tab and one done tab, the finder opens on `done` and shows only the done tab → `test/space_finder.test.js` `opens on the done filter with the cursor on the first done tab when nothing is blocked`.
- Current tab done → cursor on the current tab → `test/space_finder.test.js` `opens on done with the cursor on the current tab when it is done`.
- Current tab idle, a done tab elsewhere → cursor on the first done tab → `test/space_finder.test.js` `opens on the done filter with the cursor on the first done tab when nothing is blocked`.
- No blocked and no done tab → opens on `all`, cursor on the current tab → `test/space_finder.test.js` `opens on all with the cursor on the current tab when nothing is blocked or done`.
- A done tab on `vps` and none here → opens on `done` → `test/space_finder.test.js` `a done tab on another machine opens on done`.
- README, recipe and changelog say blocked, then done, then all → check: `grep -n "done" README.md RECIPE.md CHANGELOG.md` and read the changed lines.
- Invariant: blocked wins over done, enforced by `openingFilter` → `test/opening_filter.test.js` `blocked wins over done`.
- Invariant: never working or idle, enforced by `openingFilter` → `test/opening_filter.test.js` `working, idle and no status open on all`.
- The mod loads → check: `herdr-app check mods/space-finder`.

Per changed file, the unit tests expected:
- `mods/space-finder/main.js` (`openingFilter`): `blocked wins over done`, `a done tab opens on done when nothing is blocked`, `working, idle and no status open on all`, `no spaces, or spaces with no tabs, open on all`.

Test setup: integration tests use `addSpace` and `open()` from `test/helpers.js`; `addSpace` already takes `machine` (`test/space_finder.test.js:464` uses `machine: "vps"`), and a missing git answer is no answer, so the other-machine test needs no `gitAnswer`. The current-tab-done test has its own fixture: space `s1` holds a done tab first, the active space `s2` holds the active tab, also done. It asserts the cursor is on the `s2` tab, not on the first done row in `s1`, so `home()` alone cannot pass it. Unit tests use plain `{ tabs: [{ status }] }` objects, no host stubs.

---
Domain skills applied: software-design, glossary, diagrams.

## Critique

### Round 1 (Claude, opus, fresh session)

- Step 2 edits the shared `threeSpaces` fixture, so the blocked test could lose its done tab and stop proving that blocked wins over done. → fixed (step 2 adds a `done` option, default `true`; the blocked test keeps its done tab)
- The current-tab-done test passes without the current-tab rule when the current tab is also the first done tab. → fixed (Test setup names a fixture with an earlier done tab in `s1` and the current done tab in `s2`)
- The release rationale cites 0.4.0 and 0.5.0, which only have `Added` sections; 0.3.0 is the minor release with only `Changed`. → fixed (Decisions cite 0.3.0)
- `GLOSSARY.md` is in Files that change but not in In scope or Affected users and systems. → fixed (added to both; `RECIPE.md:42` already says "the opening filter")
