# Plan: Space folders in the finder

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-18). Type: feature. Delivery: autonomous. Codex: no.

## Problem

Etienne files his spaces into folders with the space-folders mod (jankeesvw/herdr-space-folders): Work, MySetup, Homelab and others, some colored. The sidebar shows those folders. The space finder ignores them. It lists trees by status and score only. A search for `work` finds nothing unless a space or tab has that name. A space in a colored folder shows its own color in the finder, but the folder's color in the sidebar. The finder and the sidebar disagree on where a space lives and how it looks.

## Proposed outcome

When space-folders runs, the finder shows each group's trees under folder headers, in the sidebar's folder order, with each machine's trees in no folder after that machine's folders. A search matches folder names, so `work` finds every tab in the Work folder. A space in a colored folder shows the folder's color, as the sidebar does. When space-folders does not run, the finder looks exactly as today.

## Affected users and systems

- Etienne, and anyone who runs both the finder and space-folders.
- `mods/space-finder/main.js`: `init()`, `matches()`, `rows()`, `render()`, `nest()`, `pickable()`, and new folder functions copied from space-folders' `folders.js`.
- Shared state `space-folders`, which space-folders writes. The finder only reads it.

## Constraints

- `main.js` stays one file and imports only `herdr`, `gpui-kit` and `gpui-base`. The folder rules are copied from `folders.js` in jankeesvw/herdr-space-folders (MIT, Copyright (c) 2026 Jankees van Woezik), at upstream commit `ef14c74`. The copy keeps that notice and stays diff-able against the source.
- The finder works when space-folders is not installed or not running. Then nothing changes.
- QuickJS runtime: no Node APIs, no `Object.groupBy`, no `structuredClone`.
- `rows()` stays the only row-building function. Key handling stays in `onKey()`.
- A git answer shown while the finder is open never changes. Folder data follows the same rule: it is copied once at open. A space whose place changes while the finder is open can still move, as it can today with git answers.
- Permissions: the change needs no dependency, system tool, migration or deploy file. None is approved. Any such need is a stop-and-ask.

## In scope

- Folder headers inside the filter group, inside the earlier fold and inside the other-filter group.
- Block order without a query: a block that holds a blocked tree first, then sidebar order. Sidebar order is this computer's folders in list order, then this computer's no-folder trees, then each other machine (by name) the same way.
- Block order with a query: by best tree score, sidebar order on a tie. No-folder blocks rank the same way.
- A tree goes in its main checkout's folder. Its worktree spaces follow it.
- Folder assignment as space-folders' `folderOf`: an explicit `of` entry wins (`""` and an unknown id mean no folder), else the folder whose `match` rules reach deepest into the place.
- Remote machines: each machine's own folder list. The header of a remote folder names the machine.
- The folder name put first in each tab's fuzzy text.
- The folder color on the space avatar and on the folder header's glyph.
- Folder data copied once at open.
- Docs: `AGENTS.md`, `README.md`, `RECIPE.md`, `CHANGELOG.md` (release 0.5.0), `package.json` version, `GLOSSARY.md`, and a `LICENSE-SPACE-FOLDERS` file with the upstream MIT notice.

## Out of scope

- A folder filter key (rejected in the brainstorm).
- Reading `~/.config/herdr-space-folders.json` over `exec`.
- `machineFolder`: a whole machine filed under a folder on this computer.
- The sidebar's fold state (`folded`). The finder ignores it.
- Folder icons (`icon`: an image or an emoji) and the sidebar's letter-mark palette (`STRONG`).
- Writing folder data, and dragging spaces between folders.
- space-folders' machine filter (`space-folders.filter`).

## Acceptance criteria

Examples use this computer's folders Work (color `ansi3`, rule `caren, ons-client`) and MySetup (no color, rule `dotfiles*`), in that sidebar order, and a space `journal` in no folder. No tab is blocked unless the example says so.

1. Folder headers: on filter `all` with no query, the list shows the header Work with caren and ons-client under it, indented. Then the header MySetup with dotfiles. Then journal, unindented and without a header.
2. Sidebar order: when the sidebar lists MySetup before Work, the finder shows MySetup's header first too.
3. Empty folder: a folder with no tab in a group shows no header in that group.
4. Explicit placement: a space dragged into Homelab (`of[id]` names Homelab) shows under Homelab, although `caren` matches Work's rule. A space dragged out (`of[id] = ""`) shows in no folder.
5. Unknown folder: a space whose `of` entry names a deleted folder shows in no folder.
6. Deepest rule wins: with Work's rule `~/code` and Client's rule `~/code/client`, a space working in `~/code/client/app` shows under Client.
7. Worktrees follow their checkout: a worktree space of caren, working in a folder that matches MySetup's rule, shows nested under caren inside Work.
8. Flat worktree: a worktree space whose main checkout has no git answer shows flat, in its own folder.
9. Groups: on filter `blocked` with query `c`, the blocked caren tab shows under Work above the divider, and the idle ons-client tab shows under a second Work header below the divider.
10. Earlier fold: with no query on `all`, quiet trees fold under the earlier row. Opened, they show under their own folder headers inside the fold.
11. Blocked first: on filter `all` with no query, when dotfiles has a blocked tab and Work has only working tabs, MySetup's block comes before Work's.
12. Query order: with query `dot`, MySetup (dotfiles scores best) comes before Work. On a tie, sidebar order holds.
13. Loose trees rank too: with a query whose best match is journal, journal's no-folder block comes first, and the cursor rests on journal's tab.
14. Terminal id: query `t117` puts the tab that holds t117 first, under its folder header, with the cursor on it. Enter focuses t117.
15. Cursor: Up and Down never rest on a folder header.
16. Search by folder: query `work` shows every tab in Work. Query `work car` finds caren's tabs. A worktree of caren is found by `work` too.
17. Folder name counts: the chip counts with query `work` count the Work tabs.
18. Color: caren's avatar shows Work's color (`ansi3`). dotfiles keeps its own color, because MySetup has none. A worktree of caren shows Work's color too.
19. Header look: Work's header shows a folder glyph in Work's color and the name `Work`. MySetup's glyph is dim.
20. Remote machine: a space on machine `vps` in vps's own folder Work shows under the header `Work · vps`, apart from this computer's Work. The order is this computer's folders, then journal, then vps's folders, then vps's spaces in no folder.
21. Same folder id on two machines: a folders file copied to vps, so that both machines have a folder with the same id, still gives two separate headers, `Work` and `Work · vps`, each above its own machine's trees.
22. Folded folder: a folder folded in the sidebar shows its tabs in the finder.
23. No space-folders: with shared `space-folders` absent, the rows are the same as today, and every existing test passes unchanged.
24. Frozen at open: a change to shared `space-folders` while the finder is open moves no row. The next open shows it.
25. Broken data: a machine entry without `of` still places its spaces by the `match` rules; an entry without `list` puts its spaces in no folder; the finder does not fail.

## Decisions

- One plan for all three behaviours (folder headers, folder names in search, folder color) — they share the folder lookup; search and color are a few lines on top.
- Read folders from shared `space-folders` only, no exec of the folders file — no second background queue, and space-folders not running means nothing changes.
- Folder headers go inside each group: filter group, earlier fold, other-filter group; a folder can show above and below the divider — keeps the filter-first and divider rules intact.
- Without a query, folders in sidebar order; with a query, folders ordered by their best tree score, sidebar order on a tie; inside a folder, trees keep today's order — the best match and a terminal-id hit stay at the top.
- Trees in no folder come after the folders, without a header and unindented; trees in a folder indent one step under its header — matches the sidebar, which lists spaces in no folder after its folders.
- With a query, the no-folder block ranks by its best score like a folder; without a query it comes after the folders — a best match or terminal-id hit in no folder still comes first.
- One no-folder block per machine, after that machine's folders (changed after critique round 1) — matches the sidebar, the reason the decision above gave.
- Without a query, a block that holds a blocked tree comes before blocks without one, then sidebar order (added after critique round 1) — keeps today's blocked-first rule.
- A remote space goes in a folder of its own machine's list, and that header names the machine; `machineFolder` does not count — smallest correct copy.
- The sidebar's fold is ignored: a folded folder's tabs show as if open — the finder exists to find tabs.
- The folder name is put first in the fuzzy text: folder name, then space, tab and agent names (changed after critique round 1; it was appended) — with the name appended, `work car` found nothing, and putting it first leaves today's scores unchanged.
- Folder data is frozen at open, like git answers — rows never move under the cursor for a folder edit.
- The glossary gains Folder (avoid: group) and Folder header — "group" stays reserved for filter group and other-filter group.
- Design A: copy the folders.js functions as one credited block, share `mainOf` between `nest()` and the folder lookup — meets the diff-able constraint, and search and grouping always agree.
- Delivery: autonomous, without Codex — Etienne's choice in the interview.

## Open questions

None.

## Design

### Domain terms

- Existing: place, git answer, main checkout, worktree space, tree, filter group, other-filter group, earlier fold, divider, query, filter.
- **Folder** (new) — a named set of spaces on one machine, kept by the space-folders mod. Not a space's working folder (`SpaceInfo.folder`, a path). Avoid: group.
- **Folder header** (new) — the row that names a folder above its trees, with `· <machine>` for a folder on another machine. The cursor cannot rest on it.
- "Block" is a code word only (`folderBlocks`): one folder header and its trees in one group, or one machine's trees in no folder. It is no glossary term.

### Diagrams

Before:

```mermaid
classDiagram
  class SpaceFinder {
    init(props, cx)
    matches(q) Found[] counts
    rows() Row[]
    render()
  }
  class Found { w index g ctxs }
  class Tree { main kids members best blocked busy }
  class Row { head | ctx | earlier | divider | none | new | space }
  SpaceFinder --> Found : matches() builds
  Found --> Tree : nest() groups
  Tree --> Row : rows() emits
```

After:

```mermaid
classDiagram
  class SpaceFinder {
    init(props, cx)
    matches(q) Found[] counts
    rows() Row[]
    render()
  }
  class CopiedFolderRules {
    localId(s)
    rule(pattern)
    folderOf(s, data, ps)
  }
  class TreeFunctions {
    mainOf(found) Map
    treeFolders(found, all, ps) Map
    nest(found) Tree[]
    folderBlocks(trees, all, query) Block[]
  }
  class Found { w index g folder ctxs }
  class Tree { main kids members best blocked busy }
  class Block { folder machine trees }
  class Row { head | folder | ctx | earlier | divider | none | new | space }
  SpaceFinder --> TreeFunctions : matches() and rows() call
  TreeFunctions --> CopiedFolderRules : treeFolders() calls folderOf
  Found --> Tree : nest() groups
  Tree --> Block : folderBlocks() splits
  Block --> Row : rows() emits
```

```mermaid
sequenceDiagram
  participant R as rows()
  participant M as matches()
  participant TF as treeFolders()
  participant FO as folderOf()
  participant N as nest()
  participant FB as folderBlocks()
  R ->> M : q
  M ->> TF : base Found, this.folders, ps
  TF ->> FO : once per main checkout
  M -->> R : Found with folder; ctxs scored on folder name + text
  R ->> N : per group
  R ->> FB : order(trees, q), this.folders, q
  FB -->> R : Block[]
  R ->> R : folder row if block.folder, then add(tree, folder)
```

### Signatures

JavaScript with JSDoc types, as `main.js` already uses.

New typedefs:

```js
/** @typedef {{ id: string, name: string, color: string|null, icon?: string, path?: string, match?: string, folded?: boolean }} Folder */
/** @typedef {{ list: Folder[], of: Record<string, string>, at?: number }} MachineFolders  of: local space id → folder id, "" = none */
/** @typedef {Record<string, MachineFolders>} FolderData  key "" = this computer, else the machine name */
/** @typedef {{ folder: Folder|null, machine: string|null, trees: Tree[] }} Block  folder null: that machine's trees in no folder */
```

Changed typedefs:

- `Found` gains `folder: Folder|null`: the folder of the space's tree, an object from the frozen copy.
- `Row`: `head` gains `folder: boolean` and `color: string|null`; `ctx` gains `folder: boolean`; a new kind `{ kind: "folder", f: Folder, machine: string|null }`.

Copied block, placed after `spaceAvatar`. A credit comment opens it. It names the source (`jankeesvw/herdr-space-folders`, `mods/space-folders/folders.js` at commit `ef14c74`, MIT, Copyright (c) 2026 Jankees van Woezik, see `LICENSE-SPACE-FOLDERS`) and lists every change from the source: `all()` dropped; `folders` takes the frozen copy as `all`, is not exported, and fills a missing `list` or `of`. Source order is kept. Each run of left-out source lines gets one elision comment, such as `// … ROW, STEP, indent omitted`, so a diff against the source stays short. Kept:

- `const key = (machine) => machine ?? "";` — verbatim.
- `const folders = (all, machine) => ({ list: [], of: {}, ...all[key(machine)] });` — changed, as the credit comment says.
- `export const localId = (s) => ...` — verbatim. A space's id without its `machine/` prefix.
- `const placeOf = (s, ps) => ...` — verbatim.
- `export function rule(pattern)` — verbatim. A rule pattern as a RegExp, or null for a blank pattern.
- `const reach`, `function deepest(list, score)` — verbatim.
- `export function folderOf(s, { list, of }, ps)` — verbatim. The folder id a space goes in, or null.

Left out with elision comments: `MOD`, `NEW_FOLDER`, `URGENT`, `FILLS`, `FILTER`, `HOSTS`, `hostOf`, `filterMachine`, `machineShown`, `agentShown`, `FILE`, `all`, `ROW`, `STEP`, `indent`, `readFolders`, `refreshFolders`, `saveFolders`, `homes`, `expand`, `newSpaceIn`, `collects`, `machineFolder`, and every function after `folderOf`.

New and changed functions:

```js
/** A color name or #rrggbb as a fill: #rrggbb as is, else MARK, else the theme color. spaceColor() uses it too.
 * @param {any} t theme @param {string} color @returns {string} */
const ink = (t, color) => ...

/** Each space's main checkout: for a worktree space, the first main checkout of its [machine, repo]; else the space itself.
 * @template {{ g: GitAnswer }} T @param {T[]} found @returns {Map<T, T>} */
export function mainOf(found)

/** Each space's folder, found once per main checkout in that space's own machine's folders. A worktree space takes its
 *  main checkout's folder. The folder is the object from `all`, not a copy. With no data, every space maps to null.
 * @template {{ w: SpaceInfo, g: GitAnswer }} T
 * @param {T[]} found @param {FolderData} all @param {PaneInfo[]} ps @returns {Map<T, Folder|null>} */
export function treeFolders(found, all, ps)

/** Nests each worktree space under the first main checkout of its [machine, repo] (through mainOf). Unchanged behaviour.
 * @param {Found[]} found @returns {Tree[]} */
export function nest(found)

/** One group's ordered trees as blocks, in sidebar order: for this computer, then each other machine by name in
 *  code-point order (`.sort()`, as the sidebar), that machine's folders in list order, then its no-folder block.
 *  A tree joins the block whose folder is the same object as `tree.main.folder` (identity on the frozen copy, so equal
 *  ids on two machines never merge); a tree in no folder joins its machine's no-folder block. Only blocks with a tree.
 *  Trees keep their order inside a block. Sorting breaks every tie explicitly, as order() does, and never relies on
 *  sort stability: with a query, best tree score first, then sidebar position; without, a block holding a blocked tree
 *  first, then sidebar position.
 * @param {Tree[]} trees ordered by order() @param {FolderData} all @param {string} query trimmed @returns {Block[]} */
export function folderBlocks(trees, all, query)

/** Rows other than "head", "folder", "divider" and "none".
 * @param {Row[]} rows @returns {Row[]} */
export function pickable(rows)
```

`SpaceFinder` methods that change (no new methods):

- `init(props, cx)` also sets `this.folders = JSON.parse(JSON.stringify(shared("space-folders") ?? {}))`. A deep copy, so neither the host nor a test can change it later. It is read once and never again while the finder is open.
- `matches(q)` first builds `base = spaces().map((w, index) => ({ w, index, g }))`, then `folderAt = treeFolders(base, this.folders, ps)`. It scores each tab on `[...(folder ? [folder.name] : []), w.name, ctx.name, ...agent names]` and returns `{ ...p, folder, ctxs }`. With no folder, the text is exactly today's.
- `rows()` lays out each list of trees (busy, quiet inside the earlier fold, others below the divider) through `folderBlocks`. A local `emit(list)` pushes `{ kind: "folder", f, machine }` before each block that has a folder, then `add(tree, folder)` for each tree. `add` sets `folder: Boolean(folder)` on head and ctx rows and `color: folder?.color || null` on head rows. The earlier and divider counts do not change.
- `render()`: `H.folder = 29`. Head and ctx rows indent `10 + depth * 18 + (folder ? 18 : 0)`. The head avatar uses `r.color ? ink(t, r.color) : spaceColor(t, r.w)`. A folder row shows `svg("mods/workspace-chrome/folder.svg").size(14)` in `ink(t, f.color)`, or `t.dim` when the color is null, then `f.name`, or `` `${f.name} · ${machine}` `` on another machine.

Not checked: a JavaScript project without a type checker. ESLint and the tests check it.

### Complexity

S is spaces, M main checkouts, F folders on the machines in use, R rules per folder, P panes, T trees in a group.

- `mainOf`: O(S). It runs in `matches()` and in each `nest()` call.
- `treeFolders`: O(M·P) for `placeOf`, plus O(M·F·R) regex compiles and tests. `rule()` compiles on every call, as it does upstream. One call per `rows()`. A key press runs `rows()` two or three times (`onKey()`, often `home()`, then `render()`). About 30 × 10 × 3 = 900 small regex tests per `rows()`, so about 2,700 per key: small next to `score()` per tab. No cache: the cost does not justify one.
- `folderBlocks`: O(F·T) per group, plus one sort of at most F + machines blocks.
- Host calls: one `shared()` read in `init()`. No new `exec`, `hc` or `setShared`.
- With no data: F = 0, and the added cost is O(S).

### Invariants

- With no shared `space-folders`, `rows()` returns today's rows plus `folder: false` and `color: null`, and no folder row. Enforced by the `folders()` default, then `folderOf` returning null, then one no-folder block per machine, which keeps the trees' order; and by `matches()` adding no text without a folder. Proved by the existing suite unchanged and a test.
- Every member of a tree has its main checkout's folder. Enforced by `mainOf`, which `treeFolders` and `nest` both use on the same input. Proved by the worktree tests.
- A tab found by a folder name shows inside that folder. Follows from the previous invariant, because the fuzzy text reads `Found.folder`. Proved by the worktree search test.
- The cursor never rests on a folder header. Enforced by `pickable()`. Proved by the pickable test and an Up/Down test.
- A folder header shows in a group only above at least one of its trees in that group. Enforced by `folderBlocks`, which builds blocks from trees only. Proved by the empty-folder tests.
- Folder data never changes while the finder is open. Enforced by the deep copy in `init()`. Proved by a `setShared`-after-open test. A space whose place changes can still move, as with git answers.
- A space uses only its own machine's folders, and two machines' folders never merge. Enforced by `folders(all, w.machine)` in `treeFolders`, `localId` in `folderOf`, and identity matching in `folderBlocks`. Proved by a `treeFolders` test and the same-id `folderBlocks` test.
- Broken folder data never stops a render. Enforced by the `folders()` default. Proved by a `folderOf` test.
- `main.js` imports only `herdr`, `gpui-kit` and `gpui-base`. Enforced by `test/single_file.test.js`.

### Alternatives

- **A. Copy folders.js, share `mainOf`** (chosen): a readable diff against the source, and search and grouping agree. Costs: `placeOf` duplicates `place()`, and `rule()` recompiles per call, as upstream does.
- **B. Two pure exports** (`foldersBySpace`, `folderBlocks`), reshaped private helpers, memoized `rule()`: the smallest public surface, but an upstream fix needs a hand port. Rejected for the diff-able constraint.
- **C. Least change**: `folderOf` per space in `matches()`, `byFolder` in `rows()`. Smallest diff, but a worktree whose checkout was dragged into a folder shows under it, yet a search for the folder name misses it. Rejected for that gap.

## Design decisions

- Machine order across folders: this computer first, then other machines by name in code-point order (`.sort()`). The sidebar sorts remote machines the same way (`spaces.js` `grouped()`), so this follows the "sidebar order" decision.
- Folder colors use the finder's own `MARK` palette through `ink()`, not the sidebar's letter-mark `STRONG` palette. The finder's avatars already use `MARK`, so a folder color and a space color look alike in the finder.
- The MIT notice of space-folders goes in a new `LICENSE-SPACE-FOLDERS` file, beside `LICENSE-APACHE`, so the copied block meets the MIT terms.
- No `folderOf` cache: the cost per key is small, and a cache adds state.

## Integration points

- Shared state `space-folders`, written by space-folders (`saveFolders`, `refreshFolders`). Read once, never written.
- `mods/workspace-chrome/folder.svg`, shipped with herdr-app, as the sidebar's `folderHead` uses it.
- `space.colors` and `space-finder.git`: unchanged.

## Files that change

- `mods/space-finder/main.js` — header comment (folders, credit); copied block; `ink`, `mainOf`, `treeFolders`, `folderBlocks`; `nest` through `mainOf`; `pickable`; `init`, `matches`, `rows`, `render`; typedefs.
- `LICENSE-SPACE-FOLDERS` — new: the MIT notice of jankeesvw/herdr-space-folders.
- `test/helpers.js` — `addFolders(machine, list, of)` replaces `fixture.shared["space-folders"]` with a new object that holds the new machine entry (it never changes an object in place); `shape()` prints a folder row as `F:<label>`.
- `test/folder_of.test.js` — new: the copied `rule`, `folderOf`, `localId`.
- `test/tree_folders.test.js` — new: `mainOf`, `treeFolders`.
- `test/folder_blocks.test.js` — new: `folderBlocks`.
- `test/pickable.test.js` — a new test for the folder row; the existing test stays as it is.
- `test/space_finder_folders.test.js` — new: the integration tests.
- `AGENTS.md` — Domain: folder terms in the term list; bullets "folder data is frozen while the finder is open" and "a tree goes in its main checkout's folder"; Gotchas: the copied block stays diff-able against `folders.js`.
- `README.md` — a feature line for folders.
- `RECIPE.md` — what you see, how it behaves, and "Watch out": the finder reads shared `space-folders`; a machine that the sidebar files under a folder on this computer (`machineFolder`) shows under its own folders or loose in the finder.
- `CHANGELOG.md` — `0.5.0` section, Added.
- `package.json` — version `0.5.0`.
- `GLOSSARY.md` — Folder, Folder header (written at plan acceptance, its own commit).

## Order of work

1. Write the acceptance test for criterion 1 (folder headers) in `test/space_finder_folders.test.js`, with `addFolders` in `test/helpers.js`. Run it and watch it fail.
2. Add `LICENSE-SPACE-FOLDERS` and the copied block with its credit and elision comments. Write `test/folder_of.test.js`; make it pass.
3. Add `mainOf` and move `nest()` onto it. `test/nest.test.js` stays green unchanged. Write the `mainOf` tests.
4. Add `treeFolders` and its tests.
5. Add `folderBlocks` and its tests.
6. `init()` deep copy, `matches()` folder and fuzzy text, `rows()` emission, `pickable()`. Criterion 1 passes.
7. `render()`: folder row, indent, avatar color, `ink()`.
8. The remaining integration tests, one criterion at a time, red then green.
9. Docs: `AGENTS.md`, `README.md`, `RECIPE.md`, `CHANGELOG.md`, `package.json`.
10. `npm test`, `npm run lint`, `herdr-app check mods/space-finder`. Then check by hand in herdr-app with space-folders running: headers, colors, `/work`, Up/Down past a header.

## Risks

- The copy drifts from `folders.js` when upstream changes its rules. The credit comment names the source commit and every changed line, and elision comments mark what was left out, so a port is a diff.
- `folders.js` rules match more than expected: a rule without `/` or `~` matches a folder name at any depth, so `herdr-*` also takes this repository's worktrees. The finder shows what the sidebar shows; a surprise there is a sidebar setting.
- Housed machines: in the sidebar, a remote machine whose name or spaces match a local folder's rule (`machineFolder`, for example `vm-*` under Homelab) shows inside that local folder, and in a grey folder takes the housing folder's color. The finder shows those spaces under their own machine's folders or loose, in their own color. A known gap, named in `RECIPE.md`.
- Indent: a worktree inside a folder sits at 10 + 18 + 18 = 46 px. A long space name truncates sooner.
- The folder name in the fuzzy text adds loose subsequence matches. A short query can match more tabs than today when folders exist.
- Blocked-first blocks move a folder out of sidebar order when a tab in it is blocked.
- The stub tests cannot prove the real folder glyph path or the real shared-state shape. The manual check in herdr-app covers it.

## Proof

- 1 Folder headers → `test/space_finder_folders.test.js` `folder headers group trees, no-folder trees come last unindented`
- 2 Sidebar order → `test/space_finder_folders.test.js` `folders follow the sidebar's list order`
- 3 Empty folder → `test/space_finder_folders.test.js` `a folder with no tab in a group shows no header there`
- 4 Explicit placement → `test/folder_of.test.js` `an explicit folder wins over a matching rule`, `an empty entry keeps a space out of every folder`
- 5 Unknown folder → `test/folder_of.test.js` `an unknown folder id gives no folder`
- 6 Deepest rule → `test/folder_of.test.js` `the rule that reaches deepest wins`
- 7 Worktrees follow → `test/tree_folders.test.js` `a worktree space takes its main checkout's folder`; `test/space_finder_folders.test.js` `a worktree nests under its checkout inside the folder`
- 8 Flat worktree → `test/tree_folders.test.js` `a worktree without a main answer uses its own folder`
- 9 Groups → `test/space_finder_folders.test.js` `a folder shows above and below the divider`
- 10 Earlier fold → `test/space_finder_folders.test.js` `the opened earlier fold groups quiet trees under folder headers`
- 11 Blocked first → `test/folder_blocks.test.js` `without a query, a block with a blocked tree comes first`; `test/space_finder_folders.test.js` `a blocked tab's folder comes first on all`
- 12 Query order → `test/folder_blocks.test.js` `with a query, blocks sort by best score`, `a tie keeps sidebar order`
- 13 Loose trees rank → `test/folder_blocks.test.js` `with a query, a no-folder block ranks by its score`; `test/space_finder_folders.test.js` `the cursor rests on the best match in no folder`
- 14 Terminal id → `test/space_finder_folders.test.js` `a terminal id query puts its tab first under its folder`
- 15 Cursor → `test/pickable.test.js` `drops folder rows`; `test/space_finder_folders.test.js` `up and down skip folder headers`
- 16 Search by folder → `test/space_finder_folders.test.js` `a query finds tabs by folder name`, `a query of folder then space name finds the space`, `a query finds a worktree by its checkout's folder name`
- 17 Folder name counts → `test/space_finder_folders.test.js` `chip counts include tabs found by folder name`
- 18 Color → `test/space_finder_folders.test.js` `a space in a colored folder shows the folder color`, `a grey folder keeps the space color`, `a worktree in a colored folder shows the folder color`
- 19 Header look → `test/space_finder_folders.test.js` `a folder header shows its name and a glyph in the folder color`, `a grey folder's glyph is dim` (the gpui-kit stub records `text_color`); check: manual, herdr-app with space-folders running, for the real glyph
- 20 Remote machine → `test/tree_folders.test.js` `a remote space uses only its own machine's folders`; `test/folder_blocks.test.js` `each machine's folders, then its no-folder block, this computer first`; `test/space_finder_folders.test.js` `a remote folder header names its machine`
- 21 Same id on two machines → `test/folder_blocks.test.js` `folders with the same id on two machines stay apart`
- 22 Folded folder → `test/space_finder_folders.test.js` `a folder folded in the sidebar shows its tabs`
- 23 No space-folders → `npm test` (every existing test unchanged); `test/space_finder_folders.test.js` `without folder data the rows are today's`
- 24 Frozen at open → `test/space_finder_folders.test.js` `folder data changed while open moves no row` (written with `setShared` and a new value)
- 25 Broken data → `test/folder_of.test.js` `an entry without of uses the rules, one without list gives no folder`
- Invariant: every member of a tree has its main checkout's folder, enforced by `mainOf` → `test/tree_folders.test.js` `a worktree space takes its main checkout's folder`
- Invariant: `main.js` imports only the three host modules, enforced by `test/single_file.test.js` → `test/single_file.test.js` (existing)
- Mod loads → check: `herdr-app check mods/space-finder`

Per changed file, the unit tests expected:

- `mods/space-finder/main.js` copied block: `rule turns ~ into any home`, `rule turns * into one folder name`, `a rule without / or ~ matches a folder name at any depth`, `the first folder wins a tie`, `localId strips the machine prefix`.
- `mainOf`: `maps a worktree space to the first main checkout of its repo`, `maps a main checkout to itself`, `maps a space without an answer to itself`.
- `treeFolders`: `no data gives null for every space`, plus the tests above.
- `folderBlocks`: `without a query, folders keep list order and the no-folder block comes after them`, `blocks keep their trees' order`, `an empty list gives no blocks`, plus the tests above.
- `pickable`: `drops folder rows`; the existing `drops head, divider and none rows` stays unchanged.
- `nest`: existing tests, unchanged.

Test setup: `test/helpers.js` gains `addFolders(machine, list, of)`, which replaces `fixture.shared["space-folders"]` with a new object holding the new `[machine ?? ""]` entry. Remote spaces use ids such as `vps/s1` so `localId` strips the prefix. Folder rules avoid `work`, because `addSpace` defaults a space's folder to `/work/<name>`. Git answers come from the existing `gitAnswer` helper.

---
Domain skills applied: software-design, glossary, diagrams.

## Critique

### Round 1 (Claude, opus)

- Criterion 15 cannot pass with the folder name appended: `score("work car", "caren main claude Work")` is null → fixed (Etienne chose to put the folder name first; Decision, the matches step and criterion 16 updated; `work car` scores 201, `car` and `ma` scores unchanged)
- With remote machines the sidebar shows each machine's no-folder spaces after that machine's folders, not one block after all folders → fixed (Etienne chose one no-folder block per machine; Decision, `folderBlocks` and criterion 20 updated)
- Blocked-first order is lost across folders without a query → fixed (Etienne chose blocked blocks first; new Decision, criterion 11 and tests)
- How a tree joins a block is unstated, and folder ids can collide across machines → fixed (identity matching on the frozen copy; criterion 21 and a `folderBlocks` test)
- Proof renamed the existing pickable test, contradicting "every existing test unchanged" → fixed (a new test `drops folder rows`; the existing test stays)
- The worktree color in the color criterion has no proof → fixed (test `a worktree in a colored folder shows the folder color`)
- The snapshot holds a reference, and the planned `addFolders` changes data in place → fixed (deep copy at init; `addFolders` replaces objects; the frozen test uses `setShared`)
- "Rows never move under the cursor" claims too much, because the place stays live → fixed (Constraint, Decision rationale and Invariant now say a place change can still move a space, as with git answers)
- The copied block is not verbatim and its diff would be noisy → fixed (credit comment names commit `ef14c74` and every changed line; elision comments for left-out source)
- A machine entry without `of` or `list` crashes every render → fixed (defensive default in the folders helper; criterion 25 and a test)
- Machine sort order and sort stability are implicit → fixed (code-point sort order named, as the sidebar; explicit tie-breaks in `folderBlocks`)
- Housed machines (`machineFolder`) still disagree with the sidebar, unstated → fixed (added to Risks and to the `RECIPE.md` Watch out line)
- The cost figure is understated: `rows()` runs two or three times per key → fixed (Complexity corrected; no cache, recorded in Design decisions)
- The header glyph color can be tested, because the gpui-kit stub records `text_color` → fixed (two tests on criterion 19; manual check kept for the real glyph)
