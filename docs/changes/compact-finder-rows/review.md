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
