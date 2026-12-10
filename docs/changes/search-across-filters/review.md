# Review: Search across filters

## Round 1 — 2026-12-10T14:47Z — 586b08a (claude)

Checks: `npm test` 55 pass, 0 fail. `npm run lint` clean. No uncommitted changes.

Bugs and Security: nothing found. `groupOf` gives each tab one group, the divider and none rows exclude each other, the earlier fold needs no query, `pickable` drops the divider, and head rows carry no element id, so a head shown in both groups causes no id clash. No new input reaches a shell, a host call or storage.

Compliance, acceptance criteria to tests:

- Filter `blocked`, query `chk`, divider with count → `a query shows tabs outside the filter below a divider`
- Empty filter group, divider first, cursor and Enter → `an empty filter group starts with the divider` (see the nit below)
- Filter `all`, no divider → `the all filter never shows a divider`
- Nothing matches → `nothing matches says No tabs match and shows no divider`
- Head in both groups → `a space with matches in both groups shows its head in each`
- Worktree nests in the other-filter group under a dim head → `a worktree space nests inside the other-filter group`
- Up and Down skip the divider → `the divider renders its count and Up and Down skip it`
- Esc keeps the query; `b`, `d`, `a` → `a query shows tabs outside the filter below a divider`
- No query unchanged → existing tests, plus the no-divider assertion in `opens on the blocked filter…`
- Chip counts equal across filters → `chip counts stay the same with a query and a filter`

Every unit test in the Proof exists (`groupOf` 4, `nest` 4 plus one extra, `order` 3, `matches` 2, `pickable` 1). The line-87 rewrite is the intended behaviour change that Design decisions records, not a weakened test. Every file in "Files that change" changed as planned; nothing unplanned. The hand check (order of work step 5) is not in the diff; `deliver --check` covers its evidence.

Design: the code follows design B and its signatures. `tabCount` stays module-private as planned. No glossary `Avoid:` word in names, comments or tests.

- [ ] Nit: The `matches` unit test `tags each match with its group` runs only with filter `all` and an empty query, so every tag is `"filter"`; it never proves a match gets `"other"`. A case with filter `blocked` and a query would cover the tag the feature adds. — `test/space_finder.test.js:265` → fixed (Prove the other-filter tag and the empty filter group as the plan states them)
- [ ] Nit: `an empty filter group starts with the divider` reaches its state by changing the fixture after open and pressing `w`, not with the criterion's scenario (filter `blocked`, query `chk`, no blocked tab matches). A blocked tab that does not match `chk`, for example `shell`, would prove the criterion as written and drop the fixture edits. — `test/space_finder.test.js:314` → fixed (Prove the other-filter tag and the empty filter group as the plan states them)
- [ ] Nit: The new comment lines break the file's wrap: the header line is 153 characters while its neighbours wrap near 95, and the `rows()` and `render()` doc lines run to 180 and 140. The playbook targets lines under about 120. — `mods/space-finder/main.js:6` → fixed (Wrap the new comment lines in main.js)
- [ ] Nit: The `layout` test helper is one 232-character line with a nested ternary; a small `switch` or a lookup by kind would read easier. — `test/space_finder.test.js:291` → fixed (Prove the other-filter tag and the empty filter group as the plan states them)

## Round 2 — 2026-12-10T14:49Z — b2d3d43 (claude)

Checks: `npm test` 55 pass, 0 fail. `npm run lint` clean. No uncommitted code changes; only this file is untracked.

Round 1 fixes verified:

- `matches tags each match with its group` now runs with filter `blocked` and query `b`, and asserts `"other"` for `b-working` and `b-plain`. Every tab name in the fixture is unique, so the name-keyed map hides no row.
- `an empty filter group starts with the divider` now uses the criterion's scenario: filter `blocked` (from the blocked `shell` tab, which does not match `chk`), query `chk`, divider `3` first, no none row, the cursor on a tab, and Enter selects the first tab below the divider. The fixture edits after open are gone.
- The header and doc comment lines in `main.js` now wrap under 120 characters.
- `layout` is a lookup by kind; the nested ternary is gone.

Bugs and Security: nothing new. The fix commits change only tests and comments. The divider branch in `render()` has no click handler, and `onKey()` reads `pickable()` for Up, Down and Enter, so the divider never takes the cursor or a click.

Compliance and Design: unchanged from round 1. Every acceptance criterion and every Proof test is in the diff. The hand check (order of work step 5) is not in the diff; `deliver --check` covers its evidence.

No findings.
