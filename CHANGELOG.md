# Changelog

All notable changes to this project are in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

A release is a tag `X.Y.Z` and a GitHub Release that holds its section below. The Release workflow cuts one on each merge to `main`; 0.1.0 to 0.4.0 are signed tags made by hand.

## 0.11.2 - 2027-01-02

### Fixed

- The release no longer fails when a major tag would move to a commit that is not the tip of `main`. It skips that move, prints one line, and the next release of that major sets the tag.

## 0.11.1 - 2026-12-29

### Fixed

- Matching spaces to folders does less work on each render: every folder rule is built once, and a space's place is read once. This targets the "interrupted" error when the finder opens with many spaces and folder rules.

## 0.11.0 - 2026-12-23

### Changed

- A space that shows exactly one tab takes one row, a collapsed row: the avatar and a breadcrumb (`MySetup › Dotfiles › semicolon-space-key`), a `·`, then the tab label. A space with two or more tabs keeps its space head. A main checkout's dim head drops when one worktree space with one tab is all the tree shows; the main checkout goes into the breadcrumb.
- A folder that shows one row has no header: the folder, with its machine when it is on another machine, starts the breadcrumb. A folder with two or more rows keeps its header.
- The space finder window is 800px wide, up from 640px, so a breadcrumb and a tab label both have room.

## 0.10.0 - 2026-12-21

### Added

- The finder writes errors and warnings to `space-finder.log` in the herdr-app folder (`~/.config/herdr-app`), the last 200 lines.

## 0.9.0 - 2026-12-21

### Added

- A Changelog check on each pull request. It fails when the diff adds or removes a mod, or removes a shared key a mod writes, with a lower level than that change needs. A fragment can waive a rule with `overrides:` and a reason.
- A release with no fragment lists the commit subjects since the last release.
- A bare major tag (`0`) that follows the newest release of its major. Fetch tags with `--force` once origin moves it.

### Changed

- The Release workflow passes the token through a masked `extraheader` and no longer writes it into the remote URL.
- The release refuses a nested fragment, a non-`.md` file in `changelog.d/`, a `## ` heading in a fragment and an Upgrading step that refers to another step by number.
- The GitHub Release notes hold the changelog section without its `## X.Y.Z - date` heading line.

## 0.8.0 - 2026-12-20

### Changed

- A search hides a weak match: a tab with no terminal id match whose fuzzy score is under half the best fuzzy score of the query. The query `space` now shows "Herdr SpaceFinder" at the top instead of scattered matches in a folder. The chips do not count hidden tabs.

## 0.7.0 - 2026-12-20

### Added

- Every merge to `main` releases a version: a `Release X.Y.Z` commit that stamps `package.json`, `package-lock.json` and `CHANGELOG.md`, a tag `X.Y.Z`, and a GitHub Release that holds its section. A branch adds a changelog fragment instead of a version bump.

## 0.6.0 - 2026-12-20

### Changed

- The finder opens on the blocked filter when a tab is blocked, else on the done filter when a tab is done, else on all. Before, it opened on all when nothing was blocked.

## 0.5.1 - 2026-12-18

### Fixed

- A tab row shows the same label as the tab bar, such as `Claude Code` or an agent's live title, instead of the tab's position (`1`, `2`). A search matches that label.

## 0.5.0 - 2026-12-18

### Added

- Folders from the space-folders mod. When it runs, the finder shows each group's trees under folder headers in the sidebar's folder order, with each machine's trees in no folder after that machine's folders. A folder on another machine shows as `Work · vps`.
- A search matches folder names: `work` finds every tab in the Work folder, and `work car` finds caren's tabs.
- A space in a colored folder shows the folder's color, as the sidebar does. The folder header shows a folder glyph in that color.
- Folder rules copied from jankeesvw/herdr-space-folders, under its MIT license (`LICENSE-SPACE-FOLDERS`).

## 0.4.0 - 2026-12-17

### Added

- Find a tab by terminal id. A query such as `t117`, `t11` or `vps/t5` ranks the tab that holds that terminal first, and Enter focuses that terminal. A tab holds its pane terminals and the live sub-agents under them.
- Every tab row lists its terminal ids after the agent names. The ids the query matches show bright.

## 0.3.0 - 2026-12-10

### Changed

- A search shows every tab that matches. Tabs under the filter come first; the rest follow below an `in other filters: N` divider. Before, a query showed only tabs under the filter, so finding a tab on the blocked filter needed `a` first.

## 0.2.0 - 2026-12-03

### Added

- `RECIPE.md` and `preview.png`, so herdr.dev/mods can list the mod.
- `keys.json`, which binds `ctrl-shift-s` to the finder.

### Changed

- The README suggests `ctrl-shift-s`. `ctrl-shift-f` is the terminal find bar on Linux and Windows.

## 0.1.0 - 2026-12-02

### Added

- The `space-finder` mod, cloned from Herdr's picker, in `mods/space-finder/`.
- Filter mode with `b` `d` `w` `i` `a`, and search mode with `/`. Esc leaves search and keeps the query.
- Filter chips with counts.
- Fuzzy, ranked search over space, tab and agent names.
- Worktree spaces nest under their main checkout's space, on every connected machine. The git answers are cached in shared state.
- The "earlier" fold for quiet spaces, and rows for a new tab and a new space.
