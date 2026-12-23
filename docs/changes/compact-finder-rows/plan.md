# Plan: Compact finder rows

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-18). Type: feature. Delivery: autonomous. Codex: no.

## Problem

Etienne runs many spaces with few tabs each. In the space finder, one tab can cost four rows: a folder header, a dim main checkout head, a worktree space head, then the tab row. The screenshot case (filter `blocked`, one match) shows `MySetup` / dim `Dotfiles` / `└─ semicolon-space-key` / `● Status report`: 87 px of headers for one 32 px tab row. The list caps at 320 px (about ten rows), so few tabs fit before the list scrolls.

## Proposed outcome

A space that shows exactly one tab takes one row: the tab row names its own space. The screenshot case becomes one row: `● [S] 📁 MySetup › Dotfiles › semicolon-space-key · Status report  needs you  Claude Code · Claude Code  t1zd · t2ct`. A space that shows two or more tabs keeps its space head, so a group of tabs stays grouped. A folder header stays when its folder shows two or more rows.

## Affected users and systems

- Etienne, and anyone who installs the mod by clone and symlink.
- `mods/space-finder/main.js`: the Row typedef, `rows()`, `render()`.
- Tests that expect a space head or a folder header above a single tab: about 22 tests in `test/space_finder.test.js` and `test/space_finder_folders.test.js`, plus `shape()` in `test/helpers.js`.
- `RECIPE.md`, `README.md`, `CHANGELOG.md`, `package.json` (version).

## Constraints

- `rows()` stays the only row-building function. Key handling stays in `onKey()`.
- One file. Imports only `herdr`, `gpui-kit`, `gpui-base`. QuickJS runtime: no Node APIs, no newer built-ins.
- The folder rules copied from herdr-space-folders stay verbatim. This change does not touch them.
- These invariants keep holding: a git answer shown while open never changes; a worktree space nests only when both it and a main checkout have answers; a tree goes in its main checkout's folder; folder data is read once at open.
- The cursor never rests on a space head or a folder header (`pickable()`).
- Approved permissions: none needed. The change adds no package, system tool, migration or deploy file.

## In scope

- The collapse rules for space heads, dim main checkout heads and folder headers, as `## Decisions` states them.
- The collapsed row's look: tree glyph (when nested), status glyph, avatar, breadcrumb, `·`, tab label, then status word, agents, terminal ids.
- Width sharing between breadcrumb and tab label.
- The space finder window's width: 800px instead of 640px (`mod.json`).
- The same rules in the filter group, under the earlier fold and in the other-filter group.
- Updated tests and docs whose expectations change. A minor version release entry (0.6.0) in `CHANGELOG.md` and `package.json`, as commit `b7ad30b` did for 0.5.1.

## Out of scope

- A toggle, setting or key that switches between compact and full rows.
- Search scoring (`score()`), tree order (`order()`), folder block order (`folderBlocks()`), `nest()`, `treeFolders()`, `mainOf()`, `matches()`.
- Heights and looks of the earlier fold, divider, none, new and space rows.
- The folder rules copied from herdr-space-folders.
- The shipped picker mod.

## Acceptance criteria

1. Screenshot case: with filter `blocked`, folder MySetup holding main checkout `Dotfiles` (no blocked tab) and worktree space `semicolon-space-key` (one blocked tab `Status report`), the list shows exactly one row before `new tab`. It reads `MySetup › Dotfiles › semicolon-space-key · Status report`, with the folder glyph and the `S` avatar.
2. A space `journal` that shows one tab `shell`, in no folder, shows no space head. Its one row reads `journal · shell`.
3. A space `dotfiles` that shows two tabs keeps its space head, with two plain tab rows below it.
4. A tree whose main checkout `dotfiles` shows one tab `main` and whose worktree space `dotfiles-wt` shows one tab `wt` shows two rows: `dotfiles · main`, then `└─ dotfiles-wt · wt`.
5. A tree whose main checkout shows no tab and whose worktree spaces `wt-a` and `wt-b` show one tab each shows the dim head `dotfiles`, then `├─ wt-a · a`, then `└─ wt-b · b`.
6. A tree whose main checkout shows no tab and whose one worktree space shows two tabs looks as today: dim head, worktree head, two plain tab rows.
7. A folder Work that shows two rows keeps its folder header; the breadcrumbs under it do not name the folder.
8. A folder Work on machine `vps` that shows one row drops its header; the row reads `Work · vps › caren-vps · vapp`.
9. A space with one match in the filter group and two in the other-filter group shows as a collapsed row above the divider and with a space head below it.
10. A quiet one-tab space shows as a collapsed row once the earlier fold opens; the `earlier: N` count does not change.
11. The cursor can rest on a collapsed row. Enter selects its tab; ctrl-d closes it. The cursor never rests on a space head or folder header.
12. A collapsed row inside a colored folder shows its avatar in the folder color, as its space head and the sidebar do; outside a colored folder, in the space color. The folder glyph in a folded breadcrumb takes the folder color, or `dim` for a folder without one.
13. Typing a query that narrows a two-tab space to one match turns its space head and two rows into one collapsed row.
14. Every shown tab still has exactly one tab row: collapsing changes what a row shows, never how many tab rows there are.
15. The space finder window opens 800px wide.

## Decisions

- Collapse a space that shows exactly one tab; a space with 2+ shown tabs keeps its space head — fits "many spaces, few tabs".
- When a worktree space collapses, its main checkout shows no tab and the tree shows no other space, the main checkout goes into the breadcrumb (`Dotfiles › semicolon-space-key`) and its dim head drops — that is the exact case in the request.
- A tree that shows several spaces keeps its main checkout head when the main shows no tab (dim) or 2+ tabs; each one-tab space in it becomes one row with its tree glyph, avatar, space name and tab label — the tree shape stays readable.
- A main checkout that shows one tab, in a tree whose worktree space also shows one tab, becomes a collapsed row at depth 0; the worktree space a collapsed row at depth 1 with `└─` — the main checkout's own row already names the tree.
- When a folder block shows exactly one row, its folder header drops and the row's breadcrumb starts with the folder; a block with 2+ rows keeps its header — matches "this should be 1 row".
- Layout B: glyph, avatar, dim breadcrumb, separator `·`, tab label, then status word, agents, terminal ids — folder › space › tab reads left to right like a path.
- Breadcrumb and tab label share the free width evenly, each truncating at its end — the space and the tab label matter equally.
- A collapsed row's avatar follows the space head's color rule: the folder color when its folder has one, else the space color — matches the sidebar. (First chosen as "always the space color"; changed after the critique showed the sidebar uses the folder color.)
- A collapsed row's avatar is the row's own space, also when the main checkout is in the breadcrumb (`S` for semicolon-space-key) — consistent with matching the sidebar.
- A folded folder shows in the breadcrumb as the 14px folder glyph in the folder color, then the folder name, with `· <machine>` for a folder on another machine — the folder must stand out once its header is gone.
- Search scoring, tree order and folder order stay as they are; rows may switch shape while typing — matches the current rule that rows follow matches.
- Design A: a collapsed row stays a `ctx` row with one new field; `add()` returns a tree's rows; `emit()` drops a one-row folder header — every reader of ctx rows stays unchanged and the logic stays in `rows()`.
- Deliver autonomously, without Codex — a fresh Claude critiques the plan and Claude alone reviews.
- 2026-12-23, after the first hand check: widen the space finder window from 640px to 800px, in this change — collapsed rows put a breadcrumb and a tab label side by side, and the laptop screen has the room.
- 2026-12-23, at the rebase onto main: drop the `Release 0.6.0` commit and add `changelog.d/compact-finder-rows.md` with `level: minor` instead of editing `CHANGELOG.md` and `package.json` — main moved to release-on-merge, and a branch never bumps the version or edits `CHANGELOG.md` (CLAUDE.md, Releases).

## Open questions

None.

## Design

### Domain terms

Existing: folder, folder header, tree, main checkout, worktree space, tab label, filter group, other-filter group, earlier fold, divider. `RECIPE.md` already says **space head**; the glossary lacks it.

New terms, to add to `GLOSSARY.md` when the plan is accepted:

- **Space head** — the row that shows a space's avatar and name above its tab rows; the cursor cannot rest on it.
- **Collapsed row** — the tab row of a space that shows exactly one tab; it names its space with an avatar and a breadcrumb, and that space has no space head. Avoid: compact head, merged row.
- **Breadcrumb** — the dim path before a collapsed row's tab label: the folder (only when its folder header dropped), the main checkout (only when its dim head dropped), then the space.

### Diagrams

Before:

```mermaid
sequenceDiagram
  participant R as rows()
  participant E as emit(list)
  participant FB as folderBlocks()
  participant A as add(tree, folder)
  R ->> E : busy, quiet, others
  E ->> FB : trees of one list
  FB -->> E : blocks
  loop each block
    E ->> R : push folder header when block has a folder
    E ->> A : each tree
    A ->> R : push main head, its tabs, each worktree head and its tabs
  end
```

After:

```mermaid
sequenceDiagram
  participant R as rows()
  participant E as emit(list)
  participant FB as folderBlocks()
  participant A as add(tree, folder)
  R ->> E : busy, quiet, others
  E ->> FB : trees of one list
  FB -->> E : blocks
  loop each block
    E ->> A : each tree
    A -->> E : rows (space heads, tab rows, collapsed rows)
    alt folder and one row
      E ->> R : push the row with the folder in its breadcrumb
    else
      E ->> R : push folder header when block has a folder, then the rows
    end
  end
```

```mermaid
classDiagram
  class SpaceFinder {
    +rows() Row[]
    +render() Element
    +avatar(t, w, color) Element
    +lead(t, r) Element[]
  }
  class TabRow {
    kind "ctx"
    depth 0|1
    folder boolean
    collapsed Collapsed|null
  }
  class Collapsed {
    tree "" | "├─" | "└─"
    folder FolderCrumb|null
    crumb string[]
  }
  class SpaceHead {
    kind "head"
  }
  class FolderHeader {
    kind "folder"
  }
  SpaceFinder --> TabRow : builds one per shown tab
  SpaceFinder --> SpaceHead : builds 0..1 per shown space
  SpaceFinder --> FolderHeader : builds 0..1 per block
  TabRow --> Collapsed : carries 0..1
```

### Signatures

JavaScript with JSDoc, as the repository writes it.

Row typedef: only the `"ctx"` member changes.

```js
/** @typedef {{ f: Folder, machine: string|null }} FolderCrumb  a folder whose header dropped
 *  @typedef {{ tree: ""|"├─"|"└─", folder: FolderCrumb|null, crumb: string[], color: string|null }} Collapsed
 *   tree: the tree glyph at depth 1, else ""; crumb: space names, main checkout first when its head dropped, the row's own
 *   space last; color: the tree's folder color (as a space head's `color`), null = the space color */
/** | { kind: "ctx", ..., depth: 0|1, folder: boolean, collapsed: Collapsed|null }  collapsed null: a plain tab row under a space head */
```

`folderLabel` (module-level, not exported): the folder header and the breadcrumb build the same text.

```js
/** @param {Folder} f @param {string|null} machine @returns {string} "Work", or "Work · vps" for a folder on another machine */
const folderLabel = (f, machine) => (machine ? `${f.name} · ${machine}` : f.name);
```

`SpaceFinder#rows()`: signature unchanged; its doc comment gains the collapse rules. Inside:

- `add(t, folder)` returns the tree's rows instead of pushing them:
  - Every collapsed row gets `color: folder?.color || null`, the same value a space head gets.
  - Main checkout shows no tab, exactly one worktree space shows, with one tab → one collapsed row, depth 0, `crumb [main, kid]`.
  - Otherwise the top: main shows one tab → one collapsed row, depth 0, `crumb [main]`; else a space head (dim when it shows no tab) and plain tab rows.
  - Then each shown worktree space with its tree glyph: one tab → a collapsed row at depth 1, `crumb [kid]`; 2+ tabs → a space head and plain tab rows at depth 1.
- `emit(list)` per block: `rows = b.trees.flatMap((t) => add(t, b.folder))`. With a folder and exactly one row → push that row with `folder: false` and `collapsed.folder = { f: b.folder, machine: b.machine }`. Otherwise push the folder header (when the block has a folder), then the rows.

`SpaceFinder#avatar(t, w, color)`: new, extracted from the space head branch.

```js
/** The 18px space avatar: the leading emoji or first letter, white on `color` when set, else the space color.
 *  @param {any} t theme @param {SpaceInfo} w @param {string|null} color a folder color, or null @returns {Element} */
avatar(t, w, color)
```

`SpaceFinder#lead(t, r)`: new; the children before the tab label.

```js
/** A plain tab row: the status glyph. A collapsed row: the tree glyph (when set), the status glyph,
 *  `avatar(t, r.w, r.collapsed.color)`, the breadcrumb, then a dim "·".
 *  @param {any} t theme @param {Row} r a "ctx" row @returns {Element[]} */
lead(t, r)
```

The breadcrumb's element tree:

```js
h_flex().flex_1().min_w(0).overflow_hidden().gap(6).items_center().text_color(t.dim)
  .when(Boolean(c.folder), (el) => el.child(svg("mods/workspace-chrome/folder.svg").size(14).flex_none()
    .text_color(c.folder.f.color ? ink(t, c.folder.f.color) : t.dim)))
  .child(div().min_w(0).truncate().child(text))
```

`text` is one string: `[folderLabel(f, machine) when folded, ...c.crumb].join(" › ")`. The breadcrumb is one text child, so a test reads it whole from `texts()`. The folder glyph sits outside the truncating text and never shrinks. A folder without a color gets a `dim` glyph, as the folder header does.

`render()`: the `ctx` branch calls `.children(this.lead(t, r))` in place of `.child(this.glyph(...))`. The tab label keeps `div().flex_1().truncate()`, so breadcrumb and label each get half of the free width and truncate at their ends. The head branch calls `this.avatar(t, r.w, r.color)`. The folder branch calls `folderLabel(r.f, r.machine)`. `H` does not change: a collapsed row is a 32px `ctx` row.

Unchanged: `pickable`, `home`, `go`, `onKey`, `matches`, `nest`, `order`, `folderBlocks`, `treeFolders`, `mainOf`.

Not checked: herdr-space-finder is JavaScript; Steep and rbs_rails do not apply. ESLint runs.

### Complexity

- `add()`: O(members + tabs) per tree, as now. `emit()`: one `flatMap` per block. `rows()` stays O(spaces + tabs).
- No new `agents()`, `panes()`, `terminals()`, `spaces()`, `exec` or shared read.
- `render()`: a collapsed row adds 3 to 5 elements; fewer header rows means fewer rows overall. The screenshot case goes from 4 rows (119 px) to 1 row (32 px).

### Invariants

1. Every shown tab has exactly one `ctx` row. Enforced in `add()`, which maps each Match to one row. Proven by criterion 14.
2. A space head shows only when its space shows 2+ tabs, or as a dim main checkout head of a tree that shows 2+ rows below it. Enforced in `add()`.
3. A folder header has 2+ rows below it in its block; a one-row block shows no header, and that row is always a collapsed row. Enforced in `emit()`; the "always collapsed" part follows from invariant 2.
4. `collapsed.tree` is non-empty only at depth 1. Enforced in `add()`.
5. A collapsed row is a `ctx` row, so `pickable()` keeps it and Enter and ctrl-d act on it. Enforced by the row kind.
6. Every row is `H[kind]` tall; a collapsed row is `.h(32)` = `H.ctx`. Enforced in `render()`.

### Alternatives

- **A (chosen): ctx field, `add()` returns rows.** One new optional field; no reader of `ctx` rows changes; the logic stays in `rows()`.
- **B: exported pure shape functions** (`spaceShapes`, `rowCount`, `breadcrumb`, `folderLabel` plus a `SpaceShape` type). Most unit-testable, but four new exports and one more layer between tree and row; it reads as a second row builder against the "`rows()` is the only row-building function" rule. Rejected.
- **C: splice in `emit()` after `add()` pushed.** Smallest diff, but `emit()` must know how many rows `add()` pushed (execution-order connascence) and edits `out` after the fact. Rejected.

## Design decisions

- The tree glyph on a collapsed row sits first, before the status glyph, as on a space head. A depth-1 collapsed row's status glyph therefore sits right of a plain depth-1 tab row's glyph.
- `·` marks three things on one row: a folder's machine suffix, the separator before the tab label, and between agent names. Accepted as is; the folder glyph and the `›` around the machine suffix keep it readable.
- An even split is two `flex_1` siblings. A short breadcrumb leaves a gap before `·`, and a long tab label truncates at half width even when the breadcrumb is short. That follows the decision word for word.
- A collapsed row keeps the tab row indent `pl(10 + depth*18 + (folder ? 18 : 0))`; `folder` is false when its folder header dropped.

## Integration points

- gpui-kit layout: `flex_1`, `truncate`, `flex_none`, `svg` (`mods/workspace-chrome/folder.svg`), as the code already uses.
- Shared `space.colors` through `spaceColor()`, unchanged.
- Shared `space-folders` frozen copy, unchanged.

## Files that change

- `mods/space-finder/main.js` — Row typedef, `folderLabel`, `rows()` (`add`, `emit`, doc comment), `avatar()`, `lead()`, `render()` head, folder and ctx branches, header comment line.
- `test/space_finder_compact.test.js` — new: the acceptance tests for this change.
- `test/space_finder.test.js`, `test/space_finder_folders.test.js` — expectations that assumed a space head or folder header above one tab. Where a test's subject still holds (a folder header in both groups, a space head in the folder color, nesting under a head, today's rows without folder data), the fixture gains a second tab or space so the header or head still shows, and the title stays. Only a test whose subject this change alters gets a new expectation and title; its collapsed case moves to `test/space_finder_compact.test.js`. Known cases: `space_finder_folders.test.js` L44, L160, L168, L177, L251 (`colorOf()` and `head` lookups), `space_finder.test.js` L127, L134, L355. No test is removed or skipped.
- `test/helpers.js` — `shape()` prints a collapsed row as `<depth>:<breadcrumb text> · <label>`, the breadcrumb text exactly as `lead()` builds it.
- `GLOSSARY.md` — the terms space head, collapsed row and breadcrumb, in their own commit at plan acceptance.
- `RECIPE.md` — the folder header, space head and tab row bullets; a new collapsed row bullet; L23 (the other-filter group "as space heads and tab rows"); L76 ("each folder header shows above its trees"); L77 (the avatar color sentence now covers collapsed rows).
- `README.md` — L10, the Folders bullet ("trees show under its folder headers"), and a line on collapsed rows.
- `mods/space-finder/mod.json` — overlay width 800 (was 640).
- `RECIPE.md` L9 and L83 — the window width.
- `changelog.d/compact-finder-rows.md` — a `level: minor` fragment with a "Changed" entry (replaces the `CHANGELOG.md` and `package.json` 0.6.0 edit; see Decisions, 2026-12-23).

## Order of work

1. Update `shape()` in `test/helpers.js` to print collapsed rows. Write the acceptance test for criterion 1 (screenshot case) in `test/space_finder_compact.test.js`, run it, watch it fail. Its fixture puts the main checkout in the MySetup folder explicitly (`addFolders(..., { <id>: "fs" })` or a lower-case `folder:` path), because `rule()` is case-sensitive and `addSpace` defaults to `/work/<name>`.
2. Add `collapsed` to the Row typedef and `folderLabel`; rewrite `add()` to return rows and `emit()` to drop a one-row folder header. Run the criterion 1 test to green for the row data. In the same step, fix the existing tests in `test/space_finder.test.js` and `test/space_finder_folders.test.js` as "Files that change" says, then run `npm test` to green.
3. Add `avatar()` and `lead()`; switch the head, folder and ctx branches in `render()`. Assert the rendered text order (breadcrumb, `·`, label) in the criterion 1 test. Run `npm test`.
4. Write criteria 2–14 one at a time, red then green, running `npm test` after each.
5. `npm run lint`, `herdr-app check mods/space-finder`.
6. Update `RECIPE.md`, `README.md`, `CHANGELOG.md`, `package.json`.
7. Check by hand in herdr-app: the screenshot case, width sharing with a long breadcrumb and long tab label, a colored folder (avatar and folder glyph), a nested tree.

`GLOSSARY.md` gets its terms at plan acceptance, in its own commit, before this order of work starts.

## Risks

- About 22 existing tests change their expectations. A reviewer may read that as weakening. Each change replaces a head or folder expectation with the collapsed row's breadcrumb, so it asserts at least as much.
- The stub tests cannot measure width or truncation. The even split and the truncation need the hand check in herdr-app.
- Rows change shape while typing (criterion 13). The cursor index points into `pickable()`, which keeps the same tab rows in the same order, so the cursor stays on its tab.
- `add()` grows past the 5-line method target; it stays a closure inside `rows()`, as today.

## Proof

- Criterion 1 → `test/space_finder_compact.test.js` `one blocked worktree tab in a folder takes one row`
- Criterion 2 → `test/space_finder_compact.test.js` `a space with one tab shows no space head`
- Criterion 3 → `test/space_finder_compact.test.js` `a space with two tabs keeps its space head`
- Criterion 4 → `test/space_finder_compact.test.js` `a one-tab main checkout and a one-tab worktree space take two rows`
- Criterion 5 → `test/space_finder_compact.test.js` `a dim main checkout stays above two one-tab worktree spaces`
- Criterion 6 → `test/space_finder_compact.test.js` `a dim main checkout stays above a worktree space with two tabs`
- Criterion 7 → `test/space_finder_compact.test.js` `a folder with two rows keeps its header`
- Criterion 8 → `test/space_finder_compact.test.js` `a one-row folder on another machine goes into the breadcrumb`
- Criterion 9 → `test/space_finder_compact.test.js` `a space collapses per group`
- Criterion 10 → `test/space_finder_compact.test.js` `the earlier fold shows collapsed rows and keeps its count`
- Criterion 11 → `test/space_finder_compact.test.js` `enter and ctrl-d act on a collapsed row`
- Criterion 12 → `test/space_finder_compact.test.js` `a collapsed avatar takes the folder color in a colored folder` and `a folded folder glyph takes the folder color, else dim`
- Criterion 13 → `test/space_finder_compact.test.js` `a query that leaves one match collapses the space`
- Criterion 14 → `test/space_finder_compact.test.js` `every shown tab has exactly one tab row`
- Invariant: a folder header has 2+ rows below it, enforced by `emit()` in `rows()` → `test/space_finder_compact.test.js` `a folder with two rows keeps its header` and `one blocked worktree tab in a folder takes one row`
- Invariant: `collapsed.tree` is set only at depth 1, enforced by `add()` → `test/space_finder_compact.test.js` `a dim main checkout stays above two one-tab worktree spaces`
- Width sharing and truncation → check: in herdr-app, open the finder on a space with a long breadcrumb and a long tab label; both truncate at their ends and each keeps about half the width.
- Criterion 15 → check: `mod.json` holds `"width": 800`, and the finder opens 800px wide in herdr-app (configuration, no test).
- The mod loads → check: `herdr-app check mods/space-finder`.

Per changed file, the unit tests expected:

- `mods/space-finder/main.js`: `rows()` through the finder tests above. `avatar()` and `lead()` are render helpers, as `glyph()` and `idLabel()` are today, which have no direct test: render tests cover them through `renderTexts()` and the element tree — `avatar()` by `a collapsed avatar takes the folder color in a colored folder` and the existing `space_finder_folders.test.js` avatar tests (`findAvatar`), `lead()` by `one blocked worktree tab in a folder takes one row` (text order) and `a folded folder glyph takes the folder color, else dim`. `pickable()` and the exported helpers keep their unit tests unchanged.

Test setup: the existing stubs and helpers (`addSpace`, `addFolders`, `cached`, `open`, `press`, `renderTexts`, `shape`, `labels`). Git answers through `cached()` for nested trees.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (Claude, opus)

- The order of work updates `shape()` only in step 5 and leaves the suite red from step 2 to step 6 → fixed (step 1 updates the shape helper; step 2 fixes the existing tests and runs `npm test`; every later step runs `npm test`)
- Retitling existing tests drops proof that folder headers, folder-colored heads and nesting under a head still work → fixed (where the subject holds, the fixture gains a tab or space and the title stays; only altered subjects get a new title; known cases listed in Files that change)
- The avatar color would change between collapsed and head form, and the sidebar uses the folder color, against the stated rationale → fixed (Etienne chose the space head's color rule; `Collapsed` gains `color`; criterion 12, Decisions and Proof updated)
- `GLOSSARY.md` is missing from Files that change and Order of work → fixed (listed; written in its own commit at plan acceptance)
- The docs list misses lines that become false (`RECIPE.md` L23, L76, L77; `README.md` L10) → fixed (named in Files that change)
- The breadcrumb element tree, its text children and the colorless folder glyph are unspecified → fixed (element tree in Signatures: an `h_flex` with a non-shrinking 14px glyph, `dim` without a folder color, and one truncating text child; a test for the glyph color added to Proof)
- The new public methods `avatar()` and `lead()` have no unit test → fixed (they follow the precedent of the glyph and idLabel render helpers; the render tests that cover them are named in Proof)
- The criterion 1 fixture can land outside the folder, because `rule()` is case-sensitive and `addSpace` defaults to `/work/<name>` → fixed (step 1 puts the main checkout in the folder explicitly)
