# Review: hide-weak-search-matches

## Round 1 — 2026-12-20T13:08Z — 0e5e248

Passes run: Bugs, Security, Compliance, Design. Base: `origin/main` (fetched). No uncommitted changes.

Checked:

- `npm test`: 168 pass, 0 fail (155 existing, 13 new). `npm run lint`: clean. `herdr-app check mods/space-finder`: check passed.
- Regression order: at `fdc6714` (tests only) the three regression tests and `test/strong.test.js` fail, and the guard tests pass. The fix at `f0ad469` turns them green.
- Every test the plan's Proof names exists, and no existing test changed. Every acceptance criterion has a test.
- `strong()` matches its plan signature and invariants. `matches()` is two-pass as designed, reads each host list once and still returns a Found for every space.
- Security: no external input, no new dependency, no host call added.
- Not checked here: the manual herdr-app check of plan step 8 (`/space` in the live window).

Findings:

- [ ] Nit: The header comment still says "every match shows (but a weak match, see strong())". The plan says the header no longer says "every match shows", and "but a weak match" reads as broken English. Suggest "a match shows unless it is weak (see strong())", and rewrap the paragraph: the edited line is now the only one past 120 characters in that block — `mods/space-finder/main.js:8` → fixed (Rewrap the comments that describe weak matches)
- [ ] Nit: The `matches()` doc comment lines grew to 142 and 164 characters; the block was wrapped near 120 before. Rewrap it — `mods/space-finder/main.js:414` → fixed (Rewrap the comments that describe weak matches)
- [ ] Nit: The README defines a weak match as "a fuzzy score under half the best" and leaves out that a terminal id match is never hidden. GLOSSARY, RECIPE and CHANGELOG say it; a reader of the README alone may expect `t117` to hide fuzzy matches — `README.md:8` → fixed (Say in the README that a terminal id match is never weak)

## Round 2 — 2026-12-20T14:10Z — de0dc6c

Passes run: Bugs, Security, Compliance, Design. Base: `origin/main` (fetched). No uncommitted changes besides this file.

Checked:

- `npm test`: 168 pass, 0 fail. `npm run lint`: clean. `herdr-app check mods/space-finder`: check passed.
- The three Round 1 nits hold at `de0dc6c`: the header comment and the `matches()` doc comment wrap near 120 characters, and the README says a terminal id match is never weak.
- `score("")` returns 0 and `idMatch()` returns null for a one-letter query, so an empty query hides nothing and a one-letter query (scores 10 or 18) hides nothing, as RECIPE says.
- `strong()` and the two-pass `matches()` match the plan's Design: the body, the candidate shape, one `flatMap` for the cutoff, a Found for every space, no host call in the second pass.
- Every test the plan's Proof names exists. The diff only appends tests; no existing test changed.
- Glossary `Avoid:` words: none misused in the diff ("groups" in RECIPE means filter group and other-filter group).
- Security: no external input, no new dependency, no host call added.
- Not checked here: the manual herdr-app check of plan step 8 (`/space` in the live window).

Findings:

- [ ] Nit: Dead test options. No caller passes `weakCase({ blocked: true })`, and every `searching()` call passes the filter `all`, which the finder already opens on when no tab is blocked. Drop the `blocked` option and the `filter` argument — `test/space_finder_folders.test.js:274` → fixed (Drop unused options from the weak-match test helpers)

## Round 3 — 2026-12-20T14:30Z — 62c64ae

Passes run: Bugs, Security, Compliance, Design. Base: `origin/main` (fetched). No uncommitted changes besides this file.

Checked:

- `npm test`: 168 pass, 0 fail. `npm run lint`: clean. `herdr-app check mods/space-finder`: check passed.
- The Round 2 nit holds at `62c64ae`: `weakCase()` takes no options and `searching()` takes only the query. The three callers lost the explicit `all` and still test the filter `all`: `this.filter` opens on `all` when no tab is blocked (`mods/space-finder/main.js:374`), as the acceptance criteria state.
- `62c64ae` changes only the new weak-match helpers in `test/space_finder_folders.test.js`. No assertion changed, and no existing test changed.
- `strong()` and the two-pass `matches()` still match the plan's Design and invariants. The code is unchanged since Round 2.
- Every test the plan's Proof names exists, and every acceptance criterion has a test.
- Glossary `Avoid:` words: none misused in the diff.
- Security: no external input, no new dependency, no host call added.
- Not checked here: the manual herdr-app check of plan step 8 (`/space` in the live window).

Findings:

None.
