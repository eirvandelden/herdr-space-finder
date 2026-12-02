# Plan: space finder mod for herdr-app

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-02). Type: feature. Delivery: step-by-step.

## Problem

In herdr-app, Etienne cannot reach "the tabs that need him" from the keyboard the way the old herdr-tui finder allowed. The shipped picker (`cmd-p`, `ctrl-shift-k`, and today `; space`) matches by plain substring only. It has no status filters (blocked, done, working, idle). It lists a worktree space as a flat sibling of its main checkout, so the spaces of one repository do not read as one group.

## Proposed outcome

A separate herdr-app mod, `space-finder`, in its own releasable public repository `eirvandelden/herdr-space-finder`. It opens as a window in filter mode with the old finder's modal keys. `/` starts a fuzzy search. Tabs show grouped under space headers, and each worktree space is indented under its main checkout's space. Filter chips with counts show where work waits. Anyone can install it by clone and symlink, like herdr-space-folders. The repository is set up like Etienne's other personal repositories: AGENTS.md, licenses, README, CHANGELOG, ESLint, node tests, CI, Dependabot and lefthook.

## Affected users and systems

- Etienne, and other herdr-app users who install the mod.
- herdr-app 0.1.18: the mod runs inside it and uses the `herdr`, `gpui-kit` and `gpui-base` host modules.
- git on this computer and on each connected machine: the finder runs `git rev-parse` in each space's folder.
- GitHub: a new public repository with Actions and Dependabot.
- Not affected: the shipped picker mod and the dotfiles repository (its install and `; space` binding is the separate change `space-finder-mod` there).

## Constraints

- herdr-app mods are gpui-kit JavaScript with no DOM. `~/.config/herdr-app/herdr.d.ts` and `gpui-kit.d.ts` are the truth for the API.
- A mod must hold no path import (`./`, `../`, `/`): herdr-app refuses one from a linked mod folder. The mod is one file, `main.js`, and the testable logic is exported from it.
- `herdr-app check mods/space-finder` proves the mod loads. It needs herdr-app, so it runs locally (lefthook pre-push, skipped when `herdr-app` is missing), never in CI.
- Shipped mods are overwritten on herdr-app updates; the picker is cloned, never edited.
- Approved permissions (playbook rules 11, 13): devDependencies `eslint` and `@eslint/js`; the files `.github/workflows/ci.yml`, `.github/workflows/dependabot-automerge.yml` and `.github/dependabot.yml`; the empty root commit on `main` by Claude; `gh repo create eirvandelden/herdr-space-finder --public`. Every push still needs Etienne's approval at the time.
- The Dependabot auto-merge workflow needs "Allow auto-merge" turned on in the GitHub repository settings.
- Picker-derived code keeps Herdr's Apache-2.0 license (`/Applications/Herdr.app/Contents/Resources/LICENSE`); `main.js` carries a header line that marks it as a changed copy.

## In scope

Repository setup:

- `AGENTS.md` (what the mod is, domain, commands, gotchas) and `CLAUDE.md` as a symlink to it.
- `README.md` (what it does, keys, install by clone + symlink, `keys.json` binding example), `CHANGELOG.md`, `LICENSE` (MIT) and `LICENSE-APACHE`.
- README ready to share: short and concise, led by a GIF of the finder in use (`images/space-finder.gif`) and two stills (`images/filter.png`: blocked filter with chips; `images/search.png`: a query with a nested worktree). All images show demo spaces only.
- `package.json` (`"type": "module"`, scripts `test` and `lint`, devDependencies `eslint` and `@eslint/js`), `package-lock.json`, `eslint.config.js`.
- `test/` with the node test runner and a module-resolve hook that maps `herdr`, `gpui-kit` and `gpui-base` to stubs.
- `.github/workflows/ci.yml` (ESLint and `node --test` on push and pull request), `.github/workflows/dependabot-automerge.yml` (copied from journal_administration), `.github/dependabot.yml` (npm and github-actions, weekly, 7-day cooldown).
- `lefthook.yml` with the dotfiles remote config, plus the repository's own pre-push jobs: `npm test`, and `herdr-app check` that blocks the push when the check fails and skips only when `herdr-app` is missing. Hooks installed with `lefthook install`. No `lefthook-local.yml` is tracked.
- `REVIEW.md` from the new-repo-setup skill, `.claude/settings.json`, `.gitignore` (`node_modules/`, generated `*.d.ts`, Claude session state).
- `GLOSSARY.md` with the terms agreed in this plan.

The mod, `mods/space-finder/`:

- `mod.json` (a window, not the picker's popup: the host closes a popup on Esc before the mod sees it) and `jsconfig.json`.
- Filter mode and search mode, the filter keys, Up/Down/Enter, Esc, ctrl-d.
- Fuzzy search, ranked.
- Tabs grouped under space headers; worktree spaces nested under their main checkout on every machine; a cache of the worktree answers in shared state.
- Filter chips with counts; the "earlier" fold; the "new tab" and "new space" rows; blocked spaces first.

## Out of scope

- The shipped picker: unchanged.
- The dotfiles change that installs the mod and binds `; space` (`space-finder-mod` in the dotfiles repository).
- Settled tabs get no special treatment.
- A TypeScript checker; the code carries JSDoc types for the editor only.
- Mouse-only features beyond what the picker already has (row click).
- Publishing to herdr.dev/mods.
- Tagging v0.1.0: done after the merge, outside this PR.

## Acceptance criteria

- With one blocked tab among several spaces, opening the finder shows the blocked filter active, only that tab under its space's header, and the cursor on it.
- With no blocked tab, opening the finder shows all tabs and the cursor on the current tab.
- In filter mode, pressing `d` shows only finished tabs; `w` only working tabs; `i` only idle tabs; `a` every tab.
- Each filter chip shows its count, for example "b blocked 2" when two tabs are blocked.
- Pressing `/` and typing `sfm` finds the tab "main" in space "space-finder" (subsequence), and a tab named "sfm" ranks above it.
- In search mode, typing `/` adds "/" to the query; Esc returns to filter mode with the query still applied, and a second Esc closes the finder.
- With query "claude" and filter `b`, only blocked tabs whose space, tab or agent name match "claude" show.
- A space whose folder is a linked worktree of the repository "dotfiles" shows indented under the "dotfiles" space.
- With filter `b`, a blocked tab in a worktree space shows under its main checkout's header even when the main checkout has no blocked tab; that header shows dimmed and without tabs.
- A worktree space on another machine nests under its main checkout on that machine; when that machine does not answer, its spaces show flat.
- On the second opening, worktree spaces show nested at once, without rows moving.
- Enter on a tab row goes to that tab and closes the finder; ctrl-d on a tab row closes that tab.
- With filter `b` and nothing blocked, the list shows "No blocked tabs" and still offers "new tab" and "new space".
- On filter `a`, spaces with no agent fold under "earlier: 3 quiet spaces"; Enter on that row unfolds them; while searching they show unfolded.
- `npm test` and `npm run lint` pass locally and in CI; `herdr-app check mods/space-finder` exits 0.

## Decisions

(Carried from the brainstorm; agreed before this interview.)

- The finder is its own mod in its own repository, released like `jankeesvw/herdr-space-folders` — releasable separately; installing it and binding `; space` is the dotfiles change `space-finder-mod`.
- Cloned from the shipped picker; the shipped picker stays untouched — shipped mods are overwritten on update.
- Modal keys from the old herdr-tui finder: opens in filter mode; `/` starts fuzzy search; `b` blocked, `d` done, `w` working, `i` idle, `a` all; Up/Down and Enter go; Esc leaves search first, then closes — muscle memory.
- In search mode `/` is typed into the query; only Esc leaves search — no ambiguity.
- Rows are tabs grouped under space headers; filters hide non-matching tabs and spaces — like the picker.
- Worktree spaces nest under their main checkout's space, by the space-folders rule (`--git-common-dir` vs `--show-toplevel`); filters apply to both levels — Etienne chose nesting over branch labels.
- Row building in one function, key handling separate — Etienne may swap the key model or rows after seeing it.
- Search is fuzzy (subsequence, ranked) — not the picker's substring.

(From this interview.)

- Keep from the picker: blocked spaces first, ctrl-d closes the selected tab, the "earlier" fold for quiet spaces, the "new tab" / "new space" rows — Etienne kept all four.
- Open on the blocked filter when any tab is blocked, else on all — blocked work first.
- Esc from search keeps the query and returns to filter mode, so status filters stack on it — narrows fastest.
- List spaces of every machine and run the worktree rule on each machine (`exec(..., { on: machine })`); an unreachable machine leaves its spaces flat — the finder looks the same everywhere; space-folders proves the rule remotely.
- A worktree with matches under a main checkout without matches keeps the main checkout's header, dimmed, without tabs — a lone indented worktree reads as misplaced.
- Cache the worktree answers in shared state and refresh them in the background — rows that jump under the cursor break Up/Down.
- Search ranks each group by its best tab and the tabs in a group by score; a main checkout ranks by the best score in its tree — keeps the decided nesting.
- Cursor opens on the current tab if it matches, else the first match; an empty filter shows "No … tabs" above the new-tab/new-space rows — Enter always does something sensible.
- Settled tabs are treated like any other tab, as in the picker — the finder lists all tabs; settling is the sidebar's business.
- Filter chips with counts in the header, "/ to search" in the search field — the modal keys are otherwise invisible.
- Layout: the mod in `mods/space-finder/`; package.json, tests, CI at the root — same shape as herdr-space-folders; herdr-app never loads test files.
- Tests on node's built-in runner (`node --test`), with a module-resolve hook mapping `herdr`, `gpui-kit`, `gpui-base` to stubs; no test dependency — no Ruby in a JavaScript repo.
- ESLint as devDependency (`eslint`, `@eslint/js`), approved — the common JavaScript linter.
- JSDoc types and no type checker in CI — CI cannot get herdr.d.ts without herdr-app.
- License: MIT for Etienne's code plus LICENSE-APACHE for the picker-derived code — match space-folders.
- Releases: semver tags and CHANGELOG.md, v0.1.0 after the first merge — versions for other users.
- CI files: `ci.yml`, `dependabot-automerge.yml`, `dependabot.yml`, approved — same dependency flow as Etienne's other personal repositories.
- Claude makes the empty root commit on main as a one-time exception, then `gh repo create eirvandelden/herdr-space-finder --public`, each step after approval — an empty commit holds no code, so the exception costs nothing.
- One plan and one PR for repository setup and the mod — setup without the mod has nothing to lint or test.
- Design: keep the picker's shape (one View class, small diff) over a pure core with a thin View — stays diff-able against the shipped picker, so upstream fixes port over.
- With a query, trees order by their best tab score first, then blocked first, then space order — a search exists to find the best match.
- When git cannot be asked (a machine does not answer), the space keeps its cached git answer and stays nested; it shows flat only when no answer was ever known — worktrees rarely change, and stable rows were the reason for the cache. This refines "an unreachable machine leaves its spaces flat".
- Glossary terms agreed as listed in `### Domain terms` — one vocabulary across plan, code and README.
- Riskiest part: git calls slowing the popup; every git exec gets a 5-second timeout and a manual check runs with a remote machine asleep — a dead machine must never stall the finder.

(Amendment, 2026-12-02.)

- Lefthook: the dotfiles remote config, like journal_administration, plus repository jobs only: pre-push `npm test` and a `herdr-app check` whose failure blocks the push; no tracked `lefthook-local.yml` — Etienne chose repo jobs only, as the new-repo-setup skill keeps `lefthook-local.yml` untracked. The first `herdr-app check` job ran `check || echo skipped`, so a failing check passed the push.
- README for sharing: short and concise, with a GIF of the finder and stills — Etienne wants the repository ready to share.
- Images show a demo set of spaces, opened for the capture and closed afterwards — the repository is public and Etienne's real spaces hold work names.
- Claude records with `screencapture -v` (Etienne granted Screen Recording) and types the key script with `osascript` System Events keystrokes, overriding the herdr-app guide's rule against key automation on the real display for this take — a scripted take can be redone identically after a UI change.
- The capture runs in an isolated Herdr instance: its own core (`HC_SESSION`, XDG state and config in the scratchpad) and its own window (`HERDR_APP_HOME`, `HERDR_APP_ID`), holding only the demo spaces — the finder and the sidebar list every space of a window, so demo spaces in the real window would still show real names. If the second instance does not start cleanly, Claude stops and asks.
- OSC 7501 record format, verified: `ESC ]7501;app=<name>:state=<status> BEL`.
- Capture as run: the isolated window's home and the core socket sit in `$TMPDIR/sfdemo`, because the scratchpad path is too long for a Unix socket. The demo terminals run under a neutral `HOME` and `ZDOTDIR` with an empty zsh config and the prompt `%1~ %#`, after a first take showed Etienne's zsh path and user@host. The key script is `a`, `b`, `/`, `chk`, Esc, `a`, Down, Enter: `chk` matches the demo tabs, and Down on the all filter reaches the `tests` tab instead of the new-tab row.

## Flagged concerns

- The playbook targets classes under ~100 lines and methods near 5 lines. The picker-shaped View grows to about 420 lines, with `rows()` and `render()` far longer than 10 lines. Side chosen: the picker's shape, per the design decision; the size is an accepted risk, with the shipped picker's own 285 lines as precedent. Small exported functions (`score`, `worktree`, `pickable`) carry the logic that can leave the class without breaking the diff.

## Open questions

None.

## Design

### Domain terms

New; `GLOSSARY.md` gets them on acceptance.

- **Filter**: the status one key sets: `all`, `blocked`, `done`, `working` or `idle`, matched against `TabInfo.status`. Avoid: search, query.
- **Query**: the fuzzy text typed in search mode. It stays applied after Esc. Avoid: filter.
- **Filter mode**: the key mode the finder opens in; a plain letter sets the filter.
- **Search mode**: the key mode in which keys type into the query input.
- **Chip**: one filter in the header with its count, for example `b blocked 2`.
- **Place**: a space's machine plus its working folder (first pane cwd, else `SpaceInfo.folder`). The key of a git answer.
- **Git answer**: `{ repo, linked }` for a place, or `null` when git says it is no repository.
- **Main checkout**: a space whose git common dir is `<toplevel>/.git`.
- **Worktree space**: a space whose git common dir differs from `<toplevel>/.git`.
- **Tree**: one main checkout and the worktree spaces of the same repository on the same machine, ranked as one unit.
- **Earlier fold**: the "earlier" row that folds quiet trees (no agent status).

### Diagrams

Before: the shipped picker.

```mermaid
classDiagram
  class Picker { filter; input; at; scroll; showEarlier; machines
    init(); close(); rows(); go(r, cx); glyph(t, st); render() }
  Picker ..> herdr : spaces agents terminals run hc shared
  Picker ..> gpui_base : InputState Input v_flex h_flex
```

After (`+` new, `~` changed):

```mermaid
classDiagram
  class SpaceFinder {
    +mode : "filter" | "search"
    +filter : Filter
    ~query : string
    +git : Record~Place, GitAnswer~
    input; at; scroll; showEarlier; machines; handle
    ~init(props, cx)
    ~leave()
    ~rows() Row[]
    +onKey(e, cx)
    ~go(r, cx)
    +refresh(cx)
    +refocus()
    glyph(t, st)
    ~render()
  }
  class score { <<exported function>> }
  class worktree { <<exported function>> }
  class pickable { <<exported function>> }
  SpaceFinder ..> score : ranks each tab
  SpaceFinder ..> worktree : reads each git answer
  SpaceFinder ..> pickable : cursor rows
  SpaceFinder ..> herdr : spaces agents terminals panes exec run hc shared setShared
  SpaceFinder ..> gpui_base : InputState Input v_flex h_flex
```

Key modes:

```mermaid
stateDiagram-v2
  [*] --> Filter : open; filter blocked if a tab is blocked, else all
  Filter --> Filter : b d w i a set the filter, cursor to first tab
  Filter --> Filter : Up Down move the cursor
  Filter --> Filter : Enter on earlier folds or unfolds
  Filter --> Search : slash focuses the input
  Search --> Search : typing sets the query, cursor to first tab
  Search --> Search : Up Down move the cursor
  Search --> Filter : Esc keeps the query, focuses the list
  Filter --> [*] : Esc closes
  Filter --> [*] : Enter or ctrl-d on a tab
  Search --> [*] : Enter or ctrl-d on a tab
```

Opening:

```mermaid
sequenceDiagram
  participant F as SpaceFinder
  participant H as herdr
  F ->> H : shared("space-finder.git")
  Note over F : snapshot into this.git; rows use it at once
  F ->> H : hc machine ls (as picker)
  par one queue per machine
    loop each distinct place on that machine
      F ->> H : exec git rev-parse (cwd, on, timeout 5000)
      F ->> H : setShared("space-finder.git", merged, pruned)
      Note over F : copy into this.git only if the place has no entry
    end
  end
```

### Signatures

One file, `mods/space-finder/main.js`; imports only `herdr`, `gpui-kit`, `gpui-base`. Copied unchanged from the picker: `MARK`, `PROJECT_COLORS`, `spaceColors`, `spaceColor`, `EMOJI`, `spaceAvatar`, `glyph`. Copied from space-folders: `place()` and `where()`.

```js
/** @typedef {"all"|"blocked"|"done"|"working"|"idle"} Filter */
/** @typedef {{ repo: string, linked: boolean } | null} GitAnswer  repo: JSON [machine, commonDir] */
/** @typedef {{ kind: "head", w: SpaceInfo, depth: 0|1, tree: ""|"├─"|"└─", dim: boolean }
 *   | { kind: "ctx", w: SpaceInfo, ctx: TabInfo, mine: AgentInfo[], team: number, depth: 0|1, s: number }
 *   | { kind: "earlier", count: number } | { kind: "none", filter: Filter }
 *   | { kind: "new" } | { kind: "space", machine: string|null }} Row */
/** @typedef {Record<Filter, number>} Counts */
```

`score` — ranks how well a query matches a text.

```js
/** Case-insensitive greedy subsequence match. A consecutive match and a word-start match score more; a gap costs.
 * @param {string} query @param {string} text  space name + tab name + agent program names
 * @returns {number|null} null when query is no subsequence of text; 0 for an empty query */
export function score(query, text)
```

`worktree` — turns one `git rev-parse --path-format=absolute --show-toplevel --git-common-dir` output into a git answer.

```js
/** @param {string|null} machine @param {string} stdout  line 1 toplevel, line 2 common dir
 * @returns {GitAnswer}  linked when commonDir !== `${toplevel}/.git` */
export function worktree(machine, stdout)
```

`pickable` — the rows the cursor can rest on.

```js
/** @param {Row[]} rows @returns {Row[]} rows other than "head" and "none" */
export function pickable(rows)
```

`SpaceFinder` (default export, `extends View`) — the finder popup: lists tabs under their spaces and goes to the selected one.

```js
/** Mode filter; filter blocked when any tab is blocked, else all; query ""; this.git from the shared cache.
 *  Spawns `hc machine ls` and refresh(cx). @param {unknown} _props @param {Context} cx @returns {void} */
init(_props, cx)

/** Closes this overlay (the picker's close(); renamed because herdr.d.ts reserves async close(cx)). @returns {void} */
leave()

/** The ONE row-building function. Applies the query (score), then the filter, then nests worktree spaces under the
 *  first main checkout of their [machine, repo] (ordered() rule, from this.git), then orders trees: with a query by
 *  best score, then blocked first, then space index; without a query busy before quiet, blocked first. Adds the
 *  earlier fold (none while a query is set), a "none" row when no tab shows, then "new" and "space" rows.
 *  Puts chip counts (tabs matching the query, before the filter) on the result as `counts`.
 *  @returns {Row[] & { counts: Counts }} */
rows()

/** All key handling. ctrl-d first (closes the selected tab), so `d` never closes. Filter mode: Esc leaves;
 *  b d w i a set the filter; "/" enters search; Enter goes. Search mode: Esc returns to filter mode keeping the query;
 *  other characters stay unhandled so the Input gets them. Up/Down in both modes.
 *  @param {KeyEvent} e @param {Context} cx @returns {void} */
onKey(e, cx)

/** As picker; the earlier row calls refocus(). @param {Row|undefined} r @param {Context} cx @returns {void} */
go(r, cx)

/** Asks git about each distinct place in the background: one queue per machine, one exec at a time, timeout 5000 ms.
 *  Writes each answer to shared "space-finder.git", pruned to current places. Copies an answer into this.git only
 *  when this.git has no entry for its place. A rejected or timed-out exec writes nothing (the cached answer stays).
 *  @param {Context} cx @returns {Promise<void>} */
async refresh(cx)

/** Focuses the input in search mode and the list handle in filter mode. @returns {void} */
refocus()

/** As picker, plus: chip row under the title (active chip highlighted); placeholder "/ to search"; head and ctx rows
 *  indented by depth with the tree glyph; dim head; "none" row ("No blocked tabs", "No tabs match");
 *  on_key_down → onKey. First cursor: current tab if shown, else first ctx row. @returns {Element} */
render()
```

Not checked: herdr-space-finder is JavaScript and declined a type checker; JSDoc types serve the editor through `jsconfig.json`.

### Complexity

- `rows()` runs once per render and per handled key: O(T·A + T·L + S·P + S log S + T log T) for T tabs, A agents, L haystack length, S spaces, P panes. `score` is O(|q| + L) per tab. Under 100 tabs in practice.
- Git per opening: at most one `git rev-parse` per distinct place (≤ S), in the background, never on the render path. Queues per machine run in parallel, so a dead machine delays only its own spaces, by at most 5 s per place.
- `hc machine ls`: one per opening, as in the picker.
- Shared writes: one `setShared("space-finder.git")` per answered place; one per answer, because the popup often closes within a second.

### Invariants

1. A git answer the finder shows does not change while it is open — `refresh()` copies only for places without an entry. Needed because the cursor is an index into `pickable(rows)`.
2. A worktree space nests only when it and a main checkout of the same [machine, repo] both have answers; otherwise it is flat — `rows()`.
3. A main checkout shows dimmed with no tabs only when one of its worktree spaces shows a tab — `rows()`.
4. "new" and "space" rows are always last, also when no tab shows — `rows()`.
5. The cursor never rests on a "head" or "none" row — `pickable()`.
6. A plain letter changes the filter only in filter mode; ctrl-d never changes the filter — `onKey()`, control check first.
7. Esc in search mode never clears the query or closes the finder — `onKey()` with `stop_propagation`.
8. The shared cache holds only places of current spaces — `refresh()` prunes before it writes.
9. A rejected or timed-out git exec never changes a cached answer — `refresh()`.
10. `main.js` imports only `herdr`, `gpui-kit`, `gpui-base` — checked by a test that reads the import specifiers.

### Alternatives

- **Picker shape, small diff (chosen).** Stays diff-able against the shipped picker. Costs: `rows()` reads host globals, so tests need stubbed herdr fixtures and a View instance; chip counts ride on the rows array; the cursor is an index, so the git cache is a per-opening snapshot.
- **Pure core, thin View (rejected).** Exports `fuzzyScore`, `placeOf`, `GitCache`, `buildRows`, `chipCounts`, `strip` and an immutable `Finder` whose `press(key, rows)` returns state plus an effect; cursor by row key. Every rule testable on plain data, but the picker code is mostly rewritten and upstream fixes no longer port by diff.

## Design decisions

- `git rev-parse --path-format=absolute --show-toplevel --git-common-dir` in one call per place, where space-folders makes three; the finder needs no branch or ahead/behind.
- Chip counts count the tabs that match the query, before the status filter, so chips show what each key would show.
- A filter change or query change moves the cursor to the first tab row of the new list.
- No earlier fold while a query is set (the decided "unfolded while searching", made concrete).
- `close()` becomes `leave()`: `herdr.d.ts` reserves `async close(cx)` for host cleanup.
- Remote spaces: `exec(..., { on: machine })` with the space's `machine`; places keyed by `[machine, cwd]`, so the same path on two machines never nests across them.
- `mod.json`: a window overlay (`kind: "window"`, width 640, no height so the list sets the size), title "Space finder", `cloned_from: { name: "picker" }` with the installed version.

## Integration points

- herdr host module: `spaces()`, `agents()`, `terminals()`, `panes()`, `exec`, `run` (`tab.select`, `tab.close`, `tab.new`, `space.new`), `hc`, `shared`/`setShared` (`space.colors`, `space-finder.git`), `theme`, `settings`, `props`, `closeOverlay`.
- gpui-kit and gpui-base: `View`, `div`, `svg`, `v_flex`, `h_flex`, `InputState`, `Input`.
- Assets of the shipped `workspace-chrome` mod (`spinner.svg`, `search.svg`), referenced like the picker does.
- git on each machine.
- The dotfiles repository later pins `space-finder=eirvandelden/herdr-space-finder:mods/space-finder` and binds `; space` to `mod.open:space-finder` (separate change).
- GitHub Actions and Dependabot; the shared dotfiles lefthook config (its `eslint` pre-commit job runs `npx --no eslint`).
- The dotfiles coordinator (herdr-app terminal `t1nj`) waits for the release. Whoever merges the PR, so that `main` holds `mods/space-finder/mod.json`, runs `hc send t1nj 'Mod released: eirvandelden/herdr-space-finder'`. While `t1nj` is busy, retry at most twelve times.

## Files that change

All new.

- `mods/space-finder/main.js` — the finder (picker copy plus the design above), Apache header line marking it as a changed copy.
- `mods/space-finder/mod.json` — window spec, title, `cloned_from`.
- `mods/space-finder/jsconfig.json` — copied from the picker, for the editor.
- `package.json`, `package-lock.json` — `"type": "module"`; scripts `test` (`node --import ./test/register.js --test test/*.test.js`, so stubs and helpers do not run as tests) and `lint` (`eslint .`); devDependencies `eslint`, `@eslint/js`.
- `eslint.config.js` — `@eslint/js` recommended, ES2022 modules.
- `test/register.js`, `test/hooks.js` — `register.js` calls `module.register`; `hooks.js` is the resolve hook mapping `herdr`, `gpui-kit`, `gpui-base` to `test/stubs/`.
- `test/helpers.js` — fixture builders, a fake `cx`, `open()` and `press()` for the acceptance tests.
- `test/stubs/herdr.js` — settable fixtures (spaces, agents, terminals, panes, shared, exec answers) and recorders for `run`, `exec`, `setShared`, `closeOverlay`.
- `test/stubs/gpui-kit.js`, `test/stubs/gpui-base.js` — `View`, chainable element proxy, `InputState`, `Input`.
- `test/space_finder.test.js` — acceptance tests (View instance on fixtures).
- `test/score.test.js`, `test/worktree.test.js`, `test/pickable.test.js`, `test/single_file.test.js` — unit tests.
- `AGENTS.md`, `CLAUDE.md` (symlink to `AGENTS.md`), `README.md`, `CHANGELOG.md`, `GLOSSARY.md`, `REVIEW.md`, `LICENSE` (MIT), `LICENSE-APACHE`.
- `.gitignore`, `lefthook.yml`, `.claude/settings.json`.
- `.github/workflows/ci.yml`, `.github/workflows/dependabot-automerge.yml`, `.github/dependabot.yml`.

## Order of work

0. Repository bootstrap, each step after Etienne's approval at the time: Claude makes the empty root commit on `main`; `gh repo create eirvandelden/herdr-space-finder --public --source . --remote origin`; push `main`; `worktree-create space-finder`; `commit-plan`; push the branch.
1. Walking skeleton: `package.json`, `test/register.js`, stubs, the picker copied to `mods/space-finder/` with `mod.json`. Write the acceptance test "opens on blocked with the cursor on the blocked tab", run it, watch it fail.
2. `init` opening filter and cursor rule; make step 1 pass.
3. `onKey`: filter keys, modes, Esc, ctrl-d; `leave()`; acceptance tests for keys and Enter/ctrl-d.
4. `score` with unit tests; search mode and query ordering; acceptance tests for search and stacking.
5. Chip counts and chip row.
6. `worktree`, `place`, `refresh` with the shared cache and 5-second timeout; nesting and dim headers in `rows()`; acceptance tests for nesting, remote, unreachable, second opening.
7. Earlier fold, "none" row, new rows; acceptance tests.
8. `single_file` test; ESLint config and `npm run lint` clean.
9. Repository files: AGENTS.md, CLAUDE.md, README, CHANGELOG (Unreleased: 0.1.0 contents), GLOSSARY, REVIEW.md, licenses, .gitignore, lefthook.yml (`herdr-app check mods/space-finder` pre-push, skipped without herdr-app), .claude/settings.json, CI, Dependabot files.
10. Manual checks in herdr-app (Claude asks Etienne before linking `~/.config/herdr-app/mods/space-finder` to the worktree's mod folder, and removes the link afterwards): Esc in search does not close the popup; `/` enters search on Dvorak; nesting shows; a remote machine asleep does not stall the popup.
11. README images (Etienne grants Accessibility to Herdr first):
    1. Demo set in the scratchpad: git repo `demo-shop` with a linked worktree `demo-shop-checkout-fix`, and a folder `notes`. Open one space per folder with `herdr-app do space.new`, tabs named `api`, `checkout`, `review`, `todo`. In each tab a shell reports a status with an OSC 7501 record (blocked, done, working, idle). First verify the record format on one terminal with `herdr-app ls`; if no format works, stop and ask Etienne.
    2. Start the isolated core and window. Link `<isolated home>/mods/space-finder` to the worktree's mod folder. The real `~/.config/herdr-app` stays untouched.
    3. Select a demo space, so a stray key lands in a demo shell. Open the finder with `herdr-app do mod.open --name space-finder` and confirm it with `herdr-app status` before any keystroke.
    4. Record the Herdr window with `screencapture -v -l<window id>`. Type the script with `osascript`: `a`, `b`, `/`, `s` `f` `m`, Esc, Down, Enter, with a pause between keys.
    5. ffmpeg: trim, scale to 800 px wide, 12 fps, palette, GIF under 2 MB at `images/space-finder.gif`. Take the stills with `herdr-app shot` in the two states.
    6. Look at every image. No name outside the demo set may show.
    7. Quit the isolated window and stop the isolated core (only the ones Claude started); remove the scratch home, state and repos.
12. README rewrite: one-line pitch, GIF, a few short feature bullets, keys table, install, license; development commands stay brief and point to AGENTS.md.

## Risks

- Git calls slow the popup (Etienne's top risk): mitigated by background queues per machine, a 5-second timeout, and the cache; checked by hand with a machine asleep.
- Host key routing: the popup may handle Esc before the mod, and `/` may arrive as `key_char` rather than `key` on Dvorak. Node stubs cannot prove this; step 10 checks it, and `onKey` reads `key_char` too if needed.
- Enter in search mode may arrive through the input's `submit` event, not `on_key_down`; both paths call `go()`.
- First opening without cache: worktree spaces move under their main checkout once, as answers arrive.
- Class size over the playbook target (flagged concern).
- Auto-merge needs "Allow auto-merge" enabled in the GitHub settings; without it the workflow fails on Dependabot PRs.
- `herdr-app check` cannot run in CI; a load break only shows locally (lefthook pre-push).
- Key automation types into whatever has focus. If the finder is not open, keys land in a terminal, possibly Claude's own pane. Mitigation: select a demo space first and confirm the overlay with `herdr-app status` before each keystroke batch.
- A real space or tab name leaks into a public image. Mitigation: demo set only, and every image is inspected before commit.
- Rejected: the pure-core design (see Alternatives); Biome (Etienne chose ESLint); Apache-2.0 only (chose MIT plus Apache).

## Proof

- Opens on blocked with the cursor on the blocked tab → `test/space_finder.test.js` `opens on the blocked filter with the cursor on the blocked tab`
- Opens on all with the cursor on the current tab → `test/space_finder.test.js` `opens on all with the cursor on the current tab when nothing is blocked`
- `d`, `w`, `i`, `a` show their tabs → `test/space_finder.test.js` `each filter key shows only tabs of its status`
- Chip counts → `test/space_finder.test.js` `chips show the count per filter`
- Fuzzy search finds and ranks → `test/space_finder.test.js` `search finds a tab by subsequence and ranks the closest first`
- `/` typed in search; Esc keeps the query; second Esc closes → `test/space_finder.test.js` `esc leaves search keeping the query, then closes`
- Query and filter stack → `test/space_finder.test.js` `a status filter applies on top of the query`
- Worktree nests under its main checkout → `test/space_finder.test.js` `a worktree space nests under its main checkout`
- Dim parent header → `test/space_finder.test.js` `a main checkout without matches shows dimmed above a matching worktree`
- Remote nests; unreachable stays flat without a cached answer → `test/space_finder.test.js` `remote worktrees nest on their machine` and `an unreachable machine shows its spaces flat without a cached answer`
- Second opening nests at once → `test/space_finder.test.js` `a second opening nests from the shared cache before git answers`
- Enter goes; ctrl-d closes → `test/space_finder.test.js` `enter goes to the tab` and `ctrl-d closes the selected tab`
- Empty filter shows "No blocked tabs" and the new rows → `test/space_finder.test.js` `an empty filter says so and keeps the new rows`
- Earlier fold → `test/space_finder.test.js` `quiet spaces fold under earlier and show while searching`
- Lint, tests, load → check: `npm run lint && npm test` locally and green CI; `herdr-app check mods/space-finder` exits 0.
- Lefthook guards the push → check: `lefthook install`, then `lefthook run pre-push` passes; with `mods/space-finder/main.js` broken on purpose (not committed), `lefthook run pre-push` fails on `herdr-app check`; the file is restored afterwards.
- README is ready to share → check: README renders on GitHub with the GIF and both stills; each image shows only demo names; the GIF is under 2 MB.
- Esc, `/` on Dvorak, nesting, asleep machine in the real app → check: step 10 by hand, results in the PR body.
- Query count: not affected — no database.
- Invariant: a shown git answer never changes while open, enforced by `refresh()` → `test/space_finder.test.js` `a changed git answer does not move rows while open`
- Invariant: a failed git exec keeps the cached answer, enforced by `refresh()` → `test/space_finder.test.js` `a rejected or timed-out git call keeps the cached answer`
- Invariant: the shared cache holds only current places, enforced by `refresh()` → `test/space_finder.test.js` `the shared git cache drops places of closed spaces`
- Invariant: a letter changes the filter only in filter mode, enforced by `onKey()` → `test/space_finder.test.js` `letters type into the query in search mode`
- Invariant: only host imports, enforced by the mod rule → `test/single_file.test.js` `main.js imports only herdr, gpui-kit and gpui-base`

Per changed file, the unit tests expected:

- `mods/space-finder/main.js` `score`: `matches a subsequence`, `returns null when no subsequence`, `ignores case`, `scores a consecutive run above a scattered match`, `scores a word start above mid-word`, `returns 0 for an empty query`.
- `mods/space-finder/main.js` `worktree`: `a main checkout is not linked`, `a linked worktree is linked`, `the repo key holds the machine`.
- `mods/space-finder/main.js` `pickable`: `drops head and none rows`.

Test setup: `test/register.js` maps the host modules to stubs. `test/stubs/herdr.js` exposes a `fixture` object (spaces, agents, terminals, panes, shared, exec answers per `[machine, cwd]`, rejections) and records `run`, `exec`, `setShared` and `closeOverlay`. The gpui stubs return a chainable proxy that records `on_key_down`. Acceptance tests build a `SpaceFinder`, call `init` with a fake `cx` (`spawn` runs the async function, `notify` counts, `timer.after` no-op, `focus_handle` stub), call `render()`, and send keys to `onKey`.

---
Domain skills applied: software-design, glossary, diagrams, new-repo-setup, dependencies, object-oriented-design.
