# herdr-space-finder

## What this is

A herdr-app mod that finds a tab fast from the keyboard. It opens as a window in filter mode: `b` blocked, `d` done, `w` working, `i` idle, `a` all. `/` starts a fuzzy search. Tabs show under their space; a worktree space nests under its main checkout. Etienne and anyone who installs the mod by clone and symlink use it. It is cloned from Herdr's shipped picker and stays diff-able against it.

## Domain

Terms are in `GLOSSARY.md`: folder, folder header, filter, query, filter mode, search mode, chip, place, git answer, main checkout, worktree space, tree, earlier fold, divider, filter group, other-filter group, weak match, fragment, level, release commit, release point, backfill point, mod, surface, surface rule, fact, finding, floor, override, Changelog check, major tag. Use them in code, tests and docs.

- The finder has two key modes. A plain letter changes the filter only in filter mode. In search mode every character types into the query. Esc leaves search and keeps the query; a second Esc closes.
- A git answer shown while the finder is open never changes. `refresh()` copies an answer into the snapshot only for a place with no entry, so the cursor index never points at a moved row.
- A worktree space nests only when it and a main checkout of the same `[machine, repo]` both have answers. Otherwise it shows flat.
- Folder data is copied once at open from shared `space-folders` and never read again, so a folder edit never moves a row. A space whose place changes can still move, as with git answers.
- A tree goes in its main checkout's folder, and its worktree spaces follow it. `mainOf()` serves both `nest()` and `treeFolders()`, so search and grouping agree.
- A failed or timed-out git call changes nothing. Every git call has a 5-second timeout, so a sleeping machine never stalls the finder.
- `rows()` is the only row-building function. Key handling lives in `onKey()`.

## Releases

- A merge to `main` releases a version. The Release workflow (`.github/workflows/release.yml`, `script/semver/`) stamps `package.json`, `package-lock.json` and `CHANGELOG.md` in a `Release X.Y.Z` commit, tags it `X.Y.Z` (no `v`) and creates a GitHub Release.
- A branch never bumps the version or edits `CHANGELOG.md`. It adds one fragment, `changelog.d/<branch-slug>.md`, with a `level` (format in `changelog.d/README.md`). No fragment means a patch that lists the commit subjects since the last release.
- A release moves the major tag (`0`) to the newest release of its major only when that release commit is the tip of `origin/main` at that moment. Otherwise it skips the move and prints `major tag N not moved: …` on standard error, and the next release of that major sets the tag. GitHub refuses a `github.token` tag push at an older commit once a workflow file changed after it. A clone that holds the tag fetches tags with `--force`.
- An old major whose tag is missing or stale prints its skip line on every run. Repair it by hand from a feature worktree, because the `no-push-to-main` pre-push hook refuses a push from `main`. Missing tag: `git push origin <sha>:refs/tags/<M>`, with `<sha>` from `git rev-parse <X.Y.Z>^{commit}`. Tag at the wrong commit: `git push --force-with-lease=refs/tags/<M>:<old-sha> origin <sha>:refs/tags/<M>`, with `<old-sha>` from `git ls-remote origin refs/tags/<M>`.
- The Release job passes the token through a masked http `extraheader`, never `git remote set-url`. `script/semver/bin/release.js` refuses to run outside GitHub Actions.
- The Changelog check (`.github/workflows/changelog-check.yml`, `script/semver/bin/surface.js`) fails a pull request whose diff adds or removes a mod, or removes a shared key a mod writes, with a lower level than that change needs. A fragment can waive one rule with `overrides:` and a reason. The rules are in `script/semver/rules.js`, the one file that differs per repository.
- `npm test` parses every fragment and fails on a `CHANGELOG.md` heading newer than `package.json`.
- The `main` ruleset must not require a pull request or a check for the release push, or must list GitHub Actions as a bypass actor, or the release push fails.

## Commands

- `npm ci` — install ESLint.
- `npm test` — `node --test` with a resolve hook that maps `herdr`, `gpui-kit` and `gpui-base` to `test/stubs/`.
- `npm run lint` — ESLint.
- `herdr-app check mods/space-finder` — proves the mod loads. Needs herdr-app, so it runs locally (lefthook pre-push), never in CI.

## Gotchas

- `main.js` is one file and imports only `herdr`, `gpui-kit`, `gpui-base`. herdr-app refuses a path import (`./`, `../`, `/`) from a linked mod folder. `test/single_file.test.js` enforces this. Export testable logic from `main.js`.
- herdr-app mods have no DOM. `~/.config/herdr-app/herdr.d.ts` and `gpui-kit.d.ts` are the truth for the API. The `*.d.ts` files are generated and git-ignored.
- The runtime is QuickJS: no Node APIs, no `setTimeout`. Avoid newer built-ins such as `Object.groupBy`.
- Never edit the shipped picker (`~/.config/herdr-app/mods/picker`). herdr-app overwrites shipped mods on update.
- Picker-derived code keeps Herdr's Apache-2.0 license (`LICENSE-APACHE`). `main.js` carries a header line that marks it as a changed copy.
- The folder rules in `main.js` are copied from jankeesvw/herdr-space-folders (`folders.js`, MIT, `LICENSE-SPACE-FOLDERS`). Keep them diff-able: source order, verbatim lines, one elision comment per run of left-out code.
- A symlinked mod folder is not watched. After a change, restart herdr-app or relink.
- The stub tests cannot prove host key routing. Check by hand in herdr-app: Esc in search does not close the popup, `/` works on Dvorak.
