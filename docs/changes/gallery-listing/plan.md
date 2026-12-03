# Plan: list the space finder on herdr.dev/mods

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-03). Type: chore. Delivery: autonomous. Codex review: no.

## Problem

Herdr users cannot find the space finder on herdr.dev/mods. The gallery lists a public GitHub repository only when it holds a `RECIPE.md`, a `preview.png` and the repo topic `herdr-mod` (`~/.config/herdr-app/AGENTS.md`, "Layouts and mods other people made"). This repository has none of the three. An agent that adds the mod from the gallery also finds no `keys.json` to merge. The README suggests `ctrl-shift-f`, but on Linux and Windows Herdr's guide binds `ctrl-shift-f` to the terminal find bar (`terminal.search`), and a `terminal` binding wins over `global`. There the suggested key never opens the finder while a terminal has focus. Last, the release is half done: the signed tag `0.1.0` exists on `72d87cb` (the PR #1 merge, 2026-12-02), but `CHANGELOG.md` still lists 0.1.0 under `[Unreleased]` and no GitHub Release exists.

## Proposed outcome

Within an hour after the merge and the topic, herdr.dev/mods shows the space finder with its preview. An agent that adds it from the gallery reads a recipe written from the real files. The recipe tells the person exactly which programs the mod runs and what it reads. The agent merges a key from `keys.json` that no Herdr default binds. The README names the same key and points to the gallery. Releases follow appkit's shape: `## X.Y.Z - YYYY-MM-DD` CHANGELOG sections, tags `X.Y.Z` with no `v` prefix, and a GitHub Release per tag. Version 0.2.0 ships the gallery files; 0.1.0 gets its dated section and its GitHub Release.

## Affected users and systems

- People who browse herdr.dev/mods, and the agents that add a mod from it for them.
- People who install by clone and symlink from the README.
- The GitHub repository `eirvandelden/herdr-space-finder`: its topic, description, tags and releases.
- The mod itself does not change: `mods/space-finder/` stays byte-identical.

## Constraints

- Personal repository (`change-scope` prints `personal`).
- `main` is protected: changes only through a pull request, and the "Lint and test" check must pass. No force-push, no bypass.
- Public repository: no real space, tab, user or host name in any file or image. `images/filter.png` shows only demo spaces (`demo-shop`, `checkout-fix`, `notes`, `website`).
- `RECIPE.md` follows the guide's six sections, in order, written from the real files: exact over vague, nothing the build does not do. Person and view first; code only in Built from and Watch out.
- The existing tag `0.1.0` stays as it is. This checkout signs tags (`tag.gpgsign=true`), so the new tag is signed too.
- Approved permissions: none of playbook rules 8, 9, 11, 12 or 13 apply (no dependency, system tool, migration, dotfile or deploy file). Etienne approved the after-merge steps: `gh repo edit` (topic and description), pushing tag `0.2.0` to `origin`, and `gh release create` for `0.1.0` and `0.2.0`.

## In scope

One pull request with:

- `RECIPE.md` at the repo root, in the guide's six sections.
- `preview.png` at the repo root: a byte copy of `images/filter.png`.
- `keys.json` at the repo root: `{ "global": { "ctrl-shift-s": "mod.open:space-finder" } }`.
- `README.md`: the Install key changes to `ctrl-shift-s`, and one line under Install says the mod is on herdr.dev/mods and that an agent can build it from `RECIPE.md`.
- `CHANGELOG.md` in appkit's shape: a note line; `## 0.2.0 - <delivery date>` with the recipe, the preview, `keys.json` under `### Added` and the README key under `### Changed`; then `## 0.1.0 - 2026-12-02` with the existing entries. The `[Unreleased]` heading and its "First release, 0.1.0, after the first merge" line go.
- `package.json` and `package-lock.json`: version `0.2.0`.

After the merge, by the Claude session that runs Etienne's `/finish`, after `ship` reports the merge (the commands go in the PR body and the delivery account, because `deliver` removes this folder):

1. `gh repo edit eirvandelden/herdr-space-finder --add-topic herdr-mod --description "Find the tab that needs you, from the keyboard. A mod for the Herdr desktop app."`
2. `SHA=$(gh pr view <pr> --json mergeCommit -q .mergeCommit.oid)`, then `git fetch origin main --tags`, `git tag -s -m 0.2.0 0.2.0 "$SHA"`, `git push origin 0.2.0`. Check: `git ls-remote --tags origin '0.2.0^{}'` prints `$SHA`.
3. Write each CHANGELOG section body (heading excluded) to a notes file in the scratchpad. Then `gh release create 0.1.0 --title 0.1.0 --notes-file <0.1.0 notes> --verify-tag`, then `gh release create 0.2.0 --title 0.2.0 --notes-file <0.2.0 notes> --verify-tag --latest`.
4. Within the hour: open `https://herdr.dev/mods` and confirm the space finder shows with its preview.

## Out of scope

- Any change to `mods/space-finder/` or the tests.
- Any change to the existing tag `0.1.0`.
- A preview image made for the gallery (rejected: `images/filter.png` is good enough).
- A release workflow: `changelog.d/` fragments, `release.yml`, `changelog-check.yml` and a port of appkit's `script/semver/`. That is a separate change, `semver-releases`, planned later.
- A moving major tag (`0`): appkit moves it for workflow callers; this repository has none.
- Glossary entries for Herdr's own words (recipe, gallery, preview): `GLOSSARY.md` holds the finder's domain only.
- Tests: the change adds docs and config only. Checks prove it instead (see Proof).

## Acceptance criteria

- An agent with an empty folder reads `RECIPE.md` and finds, in this order: `# Space finder` with one paragraph and `![Space finder](preview.png)`, then What you see, How it behaves, Built from, Watch out and Done when.
- Watch out tells the person what the mod runs and reads: `git rev-parse --path-format=absolute --show-toplevel --git-common-dir` through `exec`, in each space's working folder, on each machine (on another machine through Herdr's machine connection), with a 5-second timeout, so git reads that repository's metadata; `hc machine ls --json`; the shipped icons `mods/workspace-chrome/spinner.svg` and `search.svg`; the shared keys `space.colors` and `space-finder.git`. It says the mod makes no HTTP request of its own.
- Each claim in `RECIPE.md` has a source: `mods/space-finder/main.js` or `mod.json` for looks and behaviour (for example the 640px window, the 320px list cap, `#22a99a` for `ansi6`, `tab.close`, `space.new`), `keys.json` for the key, and `~/.config/herdr-app/AGENTS.md` or this repository's `AGENTS.md` for host limits (QuickJS, an unwatched symlinked folder, `herdr-app check`).
- The recipe says the cursor starts on the current tab when that tab shows under the opening filter, else on the first tab row, else on the first row that can be picked.
- The recipe says a place that git answers "not a git repository" for gets a cached negative answer and shows flat; a rejected call, a timeout or any other failure changes nothing.
- `preview.png` at the repo root shows the finder on the blocked filter with demo spaces only, and is byte-identical to `images/filter.png`.
- An installing agent merges `keys.json`, presses `ctrl-shift-s` in a focused terminal on macOS, and the finder opens. Neither Herdr's guide nor the default keymap strings in the macOS app bind `ctrl-shift-s`. Linux and Windows are not checked by hand: the delivery records that as a limitation.
- A reader of the README sees `ctrl-shift-s`, as in `keys.json`, and a line that points to herdr.dev/mods and `RECIPE.md`.
- `CHANGELOG.md` opens with the release note line, then `## 0.2.0 - YYYY-MM-DD`, then `## 0.1.0 - 2026-12-02`. No `Unreleased` heading remains. `package.json` and `package-lock.json` say `0.2.0`.
- After the merge: the repo shows the topic `herdr-mod` and the README tagline as its description; signed tag `0.2.0` points at this PR's merge commit; GitHub Releases `0.1.0` and `0.2.0` hold their CHANGELOG sections, `0.2.0` marked latest; herdr.dev/mods lists the space finder within the hour.

## Flagged concerns

- The brainstorm decided `ctrl-shift-f`. Herdr's guide binds `ctrl-shift-f` to `terminal.search` on Linux and Windows, under `terminal`, which wins over `global`. Etienne chose a key with no default instead; `keys.json` and the README change together.
- The planned "release 0.1.0 after this merge" clashed with the existing signed tag `0.1.0`. Etienne chose to release 0.2.0 and backfill the 0.1.0 section and release.
- appkit dates a release on its merge day, through its workflow. A hand release writes the date before the merge. Side chosen: the 0.2.0 date is the delivery date; when the merge lands on a later day, the date stays as written (main is protected, a fix-up needs its own PR).
- No post-merge hook exists in `/finish`. Side chosen: the PR body and the delivery account list the after-merge commands; the Claude session that runs `/finish` runs them after `ship` reports the merge.
- Herdr's Linux and Windows default keymaps are not on this Mac. Side chosen: check the guide and the binary strings, verify by hand on macOS, and record Linux and Windows as a delivery limitation.

## Decisions

- Deliver autonomously, Claude reviewer only (no Codex review) — Etienne wants it implemented and ready; the diff is docs and config.
- README gets a line that points to the gallery and `RECIPE.md` — the README is the page people land on.
- Claude runs the topic, description, tag and release commands after the merge — no manual steps left after the merge.
- The repo description is the README tagline, "Find the tab that needs you, from the keyboard. A mod for the Herdr desktop app." — Etienne's pick; GitHub then shows the README's first line.
- Release like appkit: `## X.Y.Z - YYYY-MM-DD` CHANGELOG sections, tags `X.Y.Z` with no `v` prefix, a GitHub Release per tag. Release by hand in this PR; port the release workflow later in a separate change — the gallery does not wait on a 1000-line port.
- Release 0.2.0 and backfill 0.1.0 (its dated section and GitHub Release); the existing tag `0.1.0` stays — `keys.json` is an opt-in addition, appkit's minor level.
- Bind a key with no Herdr default instead of `ctrl-shift-f` — `ctrl-shift-f` is the terminal find bar on Linux and Windows.
- The key is `ctrl-shift-s` — "s" for space, and no Herdr default binds it.
- The recipe gets the hardest check: the reviewer checks each recipe claim against its source line by line — a fresh build trusts the recipe blindly.

## Open questions

None.

## Design

### Domain terms

Finder terms from `GLOSSARY.md` (filter, query, filter mode, search mode, chip, place, git answer, main checkout, worktree space, tree, earlier fold) are used in `RECIPE.md` as the glossary defines them. Herdr terms (recipe, preview, gallery, `keys.json`) stay Herdr's.

### Diagrams

Not affected: no object changes. Release flow:

```mermaid
sequenceDiagram
  participant PR as Pull request
  participant E as Etienne (/finish)
  participant C as Claude (finish session)
  participant GH as GitHub
  participant G as herdr.dev/mods
  PR->>E: ready, CI green
  E->>GH: merge (ship)
  C->>GH: gh repo edit --add-topic herdr-mod --description
  C->>GH: push signed tag 0.2.0 on the merge commit
  C->>GH: gh release create 0.1.0, then 0.2.0
  G->>GH: picks up topic herdr-mod (within the hour)
```

### Signatures

Not affected: no code changes.

Not checked: JavaScript repository, no Steep.

### Complexity

Not affected: no code changes.

### Invariants

- `preview.png` equals `images/filter.png` byte for byte. Enforced by the check `cmp preview.png images/filter.png` before delivery.
- `keys.json` and the README bind the same key. Enforced by the check in Proof.
- Tag `0.2.0` dereferences to this PR's merge commit. Enforced by the `git ls-remote` check after the push.

### Alternatives

- `RECIPE.md` and `preview.png` inside `mods/space-finder/`: rejected. herdr-app loads that folder as the mod, and the guide puts the recipe at the shared folder's root, beside `mods/`.
- `preview.png` as a symlink to `images/filter.png`: rejected. The gallery fetches the file over GitHub; a symlink serves its target path as text.
- Tag the fetched `origin/main` tip: rejected. Another merge between this merge and the fetch moves the tip; the PR's `mergeCommit.oid` is exact.
- No architects ran: the change has no code, so there is no object design to compare.

## Design decisions

- The macOS app's default keymap strings (`strings` on `/Applications/Herdr.app`) bind `ctrl-shift-` b, c, f, l, o, p, r, t, tab and pagedown/pageup, and not s. The implement stage re-runs this check and greps the guide. If `s` turns out taken, it stops and asks Etienne (a changed key changes agreed behaviour).
- `RECIPE.md` describes the 0.2.0 build. Its Watch out names the shipped `workspace-chrome` icons as a setup assumption.

## Integration points

- herdr.dev/mods reads the public repo: topic, `RECIPE.md`, `preview.png`, `mods/`, `keys.json`.
- An installing agent follows `~/.config/herdr-app/AGENTS.md` steps 1–5: it reads the recipe, warns about `exec` and `hc`, copies `mods/space-finder/`, merges `keys.json`, runs `herdr-app check`.
- GitHub: topic, description, tag, releases (after merge).

## Files that change

- `RECIPE.md` — new. The recipe, written from `mods/space-finder/main.js`, `mod.json`, `AGENTS.md`, `GLOSSARY.md`, `README.md` and `~/.config/herdr-app/AGENTS.md`. Content per section:
  - Name: what the person sees in one paragraph; `![Space finder](preview.png)`.
  - What you see: a 640px window overlay (`overlay.kind: window`), 18px padding, `popover` background, 13px text. Top to bottom: title "Space finder" (15px semibold) with an "Esc" button; the chip row (11px, `b blocked N` … `a all N`, the active chip on `hover` background, semibold); the 36px search field with a search icon, placeholder "/ to search", `accent` border in search mode, else `border`; the list, at most 320px tall, scrolled to keep the cursor in view. Rows: space heads (29px, 11px semibold dim, an 18px rounded avatar in the space color with the leading emoji or first letter, a `├─`/`└─` tree glyph and 18px indent for a worktree space, half opacity when no tab of the main checkout shows), tab rows (32px, status glyph, tab name, "needs you" in `blocked` color, "finished" in `done` color, agent names and `+N` team count in dim), the earlier fold (35px, top border, "earlier: N quiet spaces ▾/▴"), "No blocked tabs"/"No tabs match"/"No tabs", then "+ new tab", "+ new space" and "+ new space on <machine>" per connected machine. Space colors: `ansi6 #22a99a`, `ansi3 #e3814f`, `ansi4 #5b8def`, `ansi5 #8b7cf6`, `ansi2 #3fae6a`, `ansi1 #d9649a`; the `~` space is dim.
  - How it behaves: statuses (working: 12px spinner in `working` color; blocked and done: `●` in their color; idle: `○`; none: `·`). Opens in filter mode on blocked when any tab is blocked, else all. The cursor starts on the current tab when it shows under that filter, else on the first tab row, else on the first row that can be picked. Keys per mode, as in the README table, ctrl-d, Up/Down wrap, Enter, click. Fuzzy search over space name, tab name and agent program names; ranking. Chip counts count tabs that match the query, before the filter. Worktree nesting rule. The earlier fold for quiet trees, none while a query is set. Git answers shown while the finder is open never change.
  - Built from: one file `mods/space-finder/main.js` and `mod.json` (`place: none`, `overlay: { kind: window, width: 640 }`, `cloned_from: picker 0.1.15`). Imports only `herdr`, `gpui-kit`, `gpui-base`. `herdr` functions: `agents`, `spaces`, `terminals`, `panes`, `exec`, `run`, `hc`, `theme`, `settings`, `props`, `closeOverlay`, `shared`, `setShared`. Commands: `tab.select`, `tab.close`, `tab.new`, `space.new`. Programs: `git rev-parse …` per place, one queue per machine, 5000 ms timeout; `hc machine ls --json`. Shared keys: `space.colors` (shared with other mods) and `space-finder.git` (the git answer cache). Shipped icons: `mods/workspace-chrome/spinner.svg`, `search.svg`. The key from `keys.json`.
  - Watch out: what it runs and reads (the acceptance criterion above), and no HTTP request of its own; a "not a git repository" answer is cached as `null` and the space shows flat, while a rejected call, a timeout or another failure changes nothing; nesting needs both answers; QuickJS (no Node APIs, no `setTimeout`, avoid `Object.groupBy`); one file, no path imports from a linked folder; `close` is reserved, so the closer is `leave()`; refocus after 600 ms; Esc in search must not close the window; a symlinked folder is not watched; `ctrl-shift-f` clashes with `terminal.search` on Linux and Windows; it assumes `workspace-chrome` is installed.
  - Done when: `herdr-app check mods/space-finder` reports no error; `ctrl-shift-s` opens the finder; with a blocked tab it opens on blocked; each of `b d w i a` changes the list and the chip; `/` then `chk` finds `checkout`; Esc keeps the query, a second Esc closes; a worktree space shows under its main checkout with `└─`; ctrl-d closes the selected tab; Enter goes to the tab.
- `preview.png` — new, a copy of `images/filter.png`.
- `keys.json` — new, `{ "global": { "ctrl-shift-s": "mod.open:space-finder" } }`.
- `README.md` — the Install key; one gallery line under Install.
- `CHANGELOG.md` — appkit-shaped note line, `## 0.2.0 - <delivery date>` and `## 0.1.0 - 2026-12-02`.
- `package.json`, `package-lock.json` — version `0.2.0` (`npm version 0.2.0 --no-git-tag-version`).

## Order of work

No criterion needs a test, so work starts with the change and the checks run after it.

1. Re-run the free-key check for `ctrl-shift-s` on the Herdr binary and the guide. Taken: stop and ask Etienne.
2. Copy `images/filter.png` to `preview.png`; add `keys.json`. Commit.
3. Write `RECIPE.md` from the real files. Commit.
4. Change the README key and add the gallery line. Commit.
5. Rewrite `CHANGELOG.md` to the 0.2.0 and 0.1.0 sections; bump `package.json` and `package-lock.json` to 0.2.0. Commit.
6. Run every pre-delivery check in Proof, `npm test`, `npm run lint`, `herdr-app check mods/space-finder`. Bind the key in a scratch copy of the keys and open the finder in herdr-app by hand. Record evidence with `delivery-evidence`, and record the Linux and Windows key check as a limitation.
7. Review (the review prompt names the recipe source check), deliver, `ship --no-merge`. The PR body lists the after-merge commands and the post-merge checks.

## Risks

- A recipe claim the build does not do misleads a fresh build. Mitigation: the review checks every claim against its source.
- The free-key scan reads the macOS binary's strings; a Linux or Windows default could be missed. Mitigation: grep the guide, verify by hand on macOS, record the gap as a limitation.
- The gallery may not pick the repo up within the hour. Then the finish session reports it; nothing in the repo blocks a retry.

## Proof

Pre-delivery, run by the coordinator before review and delivery:

- Recipe has six sections in order → check: `grep -n '^# \|^## ' RECIPE.md` lists `# Space finder`, What you see, How it behaves, Built from, Watch out, Done when, in that order; `grep -c 'preview.png' RECIPE.md` is at least 1.
- Watch out names what the mod runs and reads → check: `grep -n 'git rev-parse\|hc machine ls\|workspace-chrome\|space-finder.git\|HTTP' RECIPE.md` hits inside Watch out.
- Each claim has a source → check: the reviewer goes through `RECIPE.md` claim by claim and names, for each one, the line in `main.js`, `mod.json`, `keys.json`, this repository's `AGENTS.md` or `~/.config/herdr-app/AGENTS.md` that backs it; a claim with no line is an Important finding. The review prompt names this check.
- Cursor start and git failure wording → check: the reviewer compares them with `main.js` `render()` (the `this.at === null` branch) and `learn()`.
- Preview is the filter still → check: `cmp preview.png images/filter.png`.
- Key opens the finder, no default clash → check: `strings` on the Herdr binary and `grep -n 'ctrl-shift-s' ~/.config/herdr-app/AGENTS.md` show no default; manual on macOS: merge `keys.json`, restart herdr-app, press the key in a focused terminal, the finder opens. Limitation recorded: Linux and Windows not checked by hand.
- README and `keys.json` agree → check: `node -e` parses `keys.json`, and its key appears in `README.md`; `grep -n 'herdr.dev/mods' README.md`.
- CHANGELOG and version → check: `grep -n '^## ' CHANGELOG.md` shows `## 0.2.0 - YYYY-MM-DD` then `## 0.1.0 - 2026-12-02` and no `Unreleased`; `node -p "require('./package.json').version"` prints `0.2.0`; `package-lock.json` holds `0.2.0` for the root.
- Mod unchanged → check: `git diff --stat origin/main -- mods test` is empty; `npm test`, `npm run lint`, `herdr-app check mods/space-finder` pass.

Post-merge, run by the Claude session that runs `/finish`, after the after-merge steps:

- Topic and description → check: `gh repo view eirvandelden/herdr-space-finder --json repositoryTopics,description`.
- Tag on the merge commit → check: `git ls-remote --tags origin '0.2.0^{}'` equals the PR's `mergeCommit.oid`; `git ls-remote --tags origin '0.1.0^{}'` still prints `72d87cb0e3d91e73f9df912a04aef75a008f0189`.
- Releases → check: `gh release view 0.1.0` and `gh release view 0.2.0` show their CHANGELOG sections; `0.2.0` is latest.
- Gallery → check: herdr.dev/mods in a browser lists the space finder with its preview within the hour.

Per changed file, the unit tests expected: none; no file holds code.

Test setup: none.

---
Domain skills applied: glossary, diagrams, dependencies (none added).

## Critique

### Round 1 (Codex gpt-6.1-sol)

- Tag `0.1.0` already exists, signed, on `72d87cb`; the planned `git tag 0.1.0` fails, and "lightweight" contradicts `tag.gpgsign=true` → fixed (Etienne chose 0.2.0 plus a 0.1.0 backfill; the existing tag stays; the new tag is signed with `git tag -s`)
- The recipe's "no network" and "no file outside its folder" are false: git reads repository metadata in each space folder, remote exec crosses the machine connection, and the mod loads `workspace-chrome` icons → fixed (the criterion and Watch out now list what it runs and reads, and say only "no HTTP request of its own")
- A macOS binary scan cannot prove Linux and Windows defaults → fixed (the criterion now claims the guide and the macOS strings only; Linux and Windows are a recorded delivery limitation)
- The evidence rule allowed only `main.js` and `mod.json`, but the key and the host limits come from other files → fixed (each claim names its own source: `keys.json`, this repository's `AGENTS.md` or Herdr's guide)
- The cursor does not always start on the current tab → fixed (the recipe states the fallback to the first tab row, then the first row that can be picked)
- "A failed git call changes nothing" misses the cached "not a git repository" answer → fixed (the recipe separates that negative answer from rejected, timed-out and other failed calls)
- Tagging the fetched `origin/main` tip can miss this PR's merge commit → fixed (the tag takes `gh pr view --json mergeCommit` and a `git ls-remote` check confirms it)
- The order of work ran post-merge checks before delivery → fixed (Proof splits pre-delivery and post-merge checks; the finish session owns the latter)
