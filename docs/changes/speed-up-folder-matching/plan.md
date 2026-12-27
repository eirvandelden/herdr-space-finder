# Plan: Speed up folder matching

Author: Etienne van Delden. Status: accepted (2026-12-27). Type: bugfix. Delivery: step-by-step.

## Problem

The finder shows "This view could not be rendered: interrupted" on every open. The host interrupts the render in QuickJS. Stack tops move between runs (`placeOf` in `find`, `rule` in `replace`, `get flags`). Every stack passes through `folderOf`, `deepest` and `reach`, called from `treeFolders` in `matches()`.

## Proposed outcome

The finder opens and renders with 121 spaces and 7 folders (43 rules). Folder matching does the least work per render.

## Affected users and systems

Etienne, and anyone with many spaces and folder rules. Only `mods/space-finder/main.js`.

## Constraints

- The folder section stays diff-able against jankeesvw/herdr-space-folders. Each change to a verbatim line gets a comment that says why.
- `main.js` stays one file and keeps working in QuickJS (no Node APIs).

## In scope

- `rule()` compiles each pattern once. A cache keyed by the pattern string serves later calls.
- `folderOf` calls `placeOf` once per space, not once per folder.

## Out of scope

- Logging of render errors (a separate change, later).
- Caching `treeFolders` across renders.

## Acceptance criteria

- Opening the finder with 121 spaces and 43 rules shows rows, not the render error.
- `rule()` returns the same match for a path as before, for every pattern.
- Repeated `treeFolders` calls over the same folders compile each pattern once.
- `folderOf` reads the panes for a space once, however many folders exist.

## Flagged concerns

- The cause is inferred from stack tops, not measured in QuickJS. Node timings (5 to 10 ms) look harmless. If the error stays, the next step is measuring in the host.

## Decisions

- Fix rule compilation and `placeOf` first — every stack passes through both.
- Logging is a separate change — Etienne agreed to a separate plan.

## Open questions

None.

## Design

### Domain terms

folder, rule (a pattern of "Collect spaces from"), place.

### Signatures

- `rule(pattern: string): RegExp | null` — unchanged signature. A module-level `Map` caches the result per pattern, including `null`.
- `folderOf(s, { list, of }, ps)` — unchanged. It computes `placeOf(s, ps)` once and passes the value to `reach`.

### Complexity

Per render: before, regex compiles = mains × rules; panes scanned = mains × folders. After: compiles = distinct rules once per module load; panes scanned = mains.

### Invariants

- A cached `RegExp` has no `g` or `y` flag, so `exec` keeps no state between calls.
- A rule pattern maps to the same `RegExp` source as before.

### Alternatives

- Compute `folderAt` once at open and never again: rejected, a space whose place changes can move (CLAUDE.md).

## Integration points

`treeFolders` and `folderOf` call `reach` and `rule`. `rows()` calls `matches()` on every render.

## Proof

- `test/rule_cache.test.js`: `rule()` returns the same object for the same pattern, `null` for an empty pattern, and the same matches as an uncached build.
- `test/folder_of.test.js` (extend): `folderOf` reads the panes once for a space with many folders.
- A `treeFolders` test with many spaces and folders compiles each pattern once.

## Files

- `mods/space-finder/main.js`
- `test/rule_cache.test.js`, `test/folder_of.test.js`
- `changelog.d/speed-up-folder-matching.md` (patch)
