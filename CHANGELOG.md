# Changelog

All notable changes to this project are in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

## [Unreleased]

First release, 0.1.0, after the first merge:

### Added

- The `space-finder` mod, cloned from Herdr's picker, in `mods/space-finder/`.
- Filter mode with `b` `d` `w` `i` `a`, and search mode with `/`. Esc leaves search and keeps the query.
- Filter chips with counts.
- Fuzzy, ranked search over space, tab and agent names.
- Worktree spaces nest under their main checkout's space, on every connected machine. The git answers are cached in shared state.
- The "earlier" fold for quiet spaces, and rows for a new tab and a new space.
