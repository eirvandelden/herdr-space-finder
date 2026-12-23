# Review: compact-finder-rows

## Round 1 — 2026-12-21T15:09Z — c20669e

Checks: `npm test` 171 pass, 0 fail. `npm run lint` clean. Security pass: no finding. Every criterion 1–14 and every Proof test name has a test in `test/space_finder_compact.test.js`; the gaps are below.

- [ ] Important: Weakened test. `a terminal id in a worktree space ranks its whole tree first` now asserts only `layout()` = `["ctx:feature", "ctx:t117-notes"]`, which no longer shows the main checkout. A probe with no git answers (no nesting) gives `["0:dotfiles-wt · feature", "0:journal · t117-notes"]`, so the same layout passes. The test no longer proves the tree. Assert `shape()` (`0:dotfiles › dotfiles-wt · feature`), as the plan's rule for tests whose subject still holds requires. — `test/space_finder.test.js:529` → fixed (test: prove the tree, the own avatar and header-free cursor moves)
- [ ] Important: Criterion 1 and the Decision "a collapsed row's avatar is the row's own space" are not proven. `assert.ok(text.includes("S"))` holds through "Status report" and "MySetup" alone, so an avatar built from the main checkout (`D`) also passes. Assert the avatar node itself, for example with `avatarOf(finder, "S")` and no `D` avatar. — `test/space_finder_compact.test.js:46` → fixed (test: prove the tree, the own avatar and header-free cursor moves)
- [ ] Nit: The plan's Signatures say the `rows()` doc comment gains the collapse rules. The comment is unchanged; only the file header line mentions collapsed rows. — `mods/space-finder/main.js:457` → fixed (Describe the collapse rules in the rows() doc comment)
- [ ] Nit: `the cursor never rests on a space head or folder header` alternates down and up, so the cursor only moves between tabs `a` and `b`. It never crosses the space head between `b` and the collapsed row `c`, or wraps past the folder header. — `test/space_finder_compact.test.js:149` → fixed (test: prove the tree, the own avatar and header-free cursor moves)
- [ ] Nit: `folder headers group trees, no-folder trees come last unindented` lost its check that a no-folder tree has `folder: false`: `journal` is now a collapsed row and only heads are read. Check `folder` on the `journal` ctx row too. — `test/space_finder_folders.test.js:27` → fixed (test: prove the tree, the own avatar and header-free cursor moves)

## Round 2 — 2026-12-21T15:13Z — 246c598

Checks: `npm test` 171 pass, 0 fail. `npm run lint` clean. `herdr-app check mods/space-finder` passed. No uncommitted code.

Round 1: all five findings hold as fixed. `a terminal id in a worktree space ranks its whole tree first` asserts `shape()` with the main checkout in the breadcrumb. Criterion 1 asserts the `S` avatar and no `D` avatar. The `rows()` doc comment states the collapse rules. The cursor test now wraps 8 times each way, across the space head and the folder header. The no-folder `journal` ctx row has `folder: false`.

Bugs: none. A tree always has a member with a shown tab (`nest()` filters on it), so a one-row folder block always holds a `ctx` row and `emit()` never spreads a null `collapsed`. A depth-1 collapsed row always has a depth-0 row above it in its tree, so a folded block never holds a depth-1 row. `pickable()` keeps the same tab rows in the same order, so the cursor stays on its tab when rows change shape.

Security: none. Compliance: every criterion 1–14 and every Proof test name has a test; the existing test changes add a tab or space where the subject holds and keep their titles. Docs, glossary and 0.6.0 match the plan. Design: matches Design A; `avatar()` and `lead()` return `any`, as the other render helpers do.

No findings.

## Round 3 — 2026-12-23T09:43Z — d3a1fd8

Checks: the branch is rebased on `origin/main` (0fb14e9, Release 0.10.0). `npm test` 382 pass, 0 fail. `npm run lint` clean. `herdr-app check mods/space-finder` passed. `node script/semver/bin/surface.js` against the merge base: declared level minor, exit 0. No uncommitted code.

New since round 2: the rebase, `changelog.d/compact-finder-rows.md` in place of the 0.6.0 `CHANGELOG.md` and `package.json` edit, the plan's 2026-12-23 Decision, and `a weak folder-name match hides under a strong space match` (from main) updated to collapsed rows.

Bugs: none. The branch's own `main.js` diff is line for line the one round 2 read (246c598 against its base). A one-row folder block always holds a collapsed `ctx` row, so `emit()` never spreads a null `collapsed`. `pickable()`, `go()` and ctrl-d read `r.ctx` and `r.w`, which a collapsed row carries.

Security: none. The diff adds no input path, shell call or shared write.

Compliance: the fragment parses, has `level: minor` and a `### Changed` section, and the Changelog check accepts it. The branch does not touch `CHANGELOG.md` or `package.json`, as CLAUDE.md requires. The weak-match test still proves its subject: the weak MySetup matches (`swap-sidebar-leader-key`, the `Dotfiles` tabs) stay out of the full `shape()`, and only the row shape changed. Every criterion 1–14 and every Proof test name still has its test; no test is skipped or removed. The plan's Order of work step 6 and In scope still name `CHANGELOG.md` and 0.6.0; the 2026-12-23 Decision and Files that change supersede them, so this is not a finding.

Design: matches Design A, as in round 2.

No findings.

## Round 4 — 2026-12-23T10:28Z — 07fc480

Checks: the branch sits on `origin/main` (0fb14e9, Release 0.10.0). `npm test` 382 pass, 0 fail. `npm run lint` clean. `herdr-app check mods/space-finder` passed. `node script/semver/bin/surface.js --base 0fb14e9 --head HEAD`: declared level minor, exit 0. No uncommitted code.

New since round 3: the plan's 2026-12-23 width Decision, criterion 15 and its Proof check (59cf735), and the 800px window (07fc480): `mod.json`, `RECIPE.md` L9 and L83, and a fragment line.

Bugs: none. `main.js` does not read the window width, so no layout code depends on 640. No other `640` remains outside the fragment and the plan.

Security: none. The diff changes one number in `mod.json` and prose.

Compliance: 07fc480 changes exactly the files the plan's Files that change names for the width: `mod.json` and `RECIPE.md` L9 and L83, plus the fragment. Criterion 15 is configuration; the plan proves it with a check, not a test, as the playbook allows. Every criterion 1–14 and every Proof test name still has its test; no test changed in this round. The width hand check (the window opens 800px wide) is for delivery evidence, not this review.

Design: unchanged since round 3; matches Design A.

- [ ] Nit: The fragment puts the width line between the two collapse lines, so the release notes break the collapsed-row story in two. Move the width line after the folder line. — `changelog.d/compact-finder-rows.md:8` → fixed (Put the window width last in the changelog fragment)

## Round 5 — 2026-12-23T10:35Z — dba9302

Checks: the branch sits on `origin/main` (0fb14e9, Release 0.10.0), fetched this round. `npm test` 382 pass, 0 fail. `npm run lint` clean. `herdr-app check mods/space-finder` passed. `node script/semver/bin/surface.js --base 0fb14e9 --head HEAD`: declared level minor, exit 0. No uncommitted code.

Round 4: the nit holds as fixed. The fragment lists the collapsed-row line, the folder line, then the width line.

New since round 4: dba9302 only, which moves one line in `changelog.d/compact-finder-rows.md`.

Bugs: none. Security: none. Compliance: the fragment still parses with `level: minor`; no code or test changed. Design: unchanged since round 3; matches Design A.

No findings.
