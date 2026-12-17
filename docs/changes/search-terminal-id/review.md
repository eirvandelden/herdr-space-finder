# Review: search-terminal-id

## Round 1 — 2026-12-17 (Claude reviewer)

Base: `origin/main...HEAD` at `2baf091`; working tree clean. `npm test`: 81 pass, 0 fail. `npm run lint`: clean.

### Important

None.

### Nit

- `mods/space-finder/main.js:267` and `:274` — `matches()` now reads `terminals()` twice: once for `live` (the `teamOf` walk), once for `terminalsByTab`. The plan's Complexity section says "No new host reads", and `rows()` runs `matches()` several times per keystroke. Read `terminals()` once and pass that list to both.
- `test/space_finder.test.js:455` — Proof says the existing test `enter goes to the tab` gets extended with "no `pane.focus` call". It is not extended; the new test `enter on a fuzzy-only row selects the tab with no terminal focus` proves the behaviour instead, and more strongly (whole `calls.run`). Behaviour is covered; only the Proof name differs.
- `mods/space-finder/main.js:441` — `idLabel(t, r)` is a class method the plan's Signatures did not sign (the plan says only "`render()` adds the id label"). It carries JSDoc; record it in the plan or keep it inline in `render()`.
- `RECIPE.md:82-84` — the two id-match bullets sit before the bullet that defines the fuzzy query, with a blank line between them. This splits "Search and order" into two lists and explains the id match before the query it extends. Move them after the fuzzy-query bullet.

### Passes

- Bugs: `terminalsByTab` stops the parent walk at a terminal with its own pane, so no terminal lists under two tabs; the best hit keeps the first of equal scores, which gives exact, then pane terminal, then pane order, as planned. `idMatch` lowercases before the shape gate. Click on a tab row goes through `go(r)` (`main.js:573`), so click focuses too. `rows()` spreads each `Match` into the ctx row, so `terms`, `hits` and `focus` reach `render()` and `go()`. No defect found.
- Security: `pane.focus` gets a pane id read from `panes()`; no user text reaches `run`, `exec` or `hc`. Nothing found.
- Compliance: every file in "Files that change" changed as planned; nothing unplanned. Every Proof test exists (see the nit on `enter goes to the tab`); all 8 `idMatch` and 7 `terminalsByTab` unit tests exist. No test weakened, skipped or deleted. The three manual checks (focus lands in the pane, remote id, `herdr-app check`) are not provable from the diff; delivery evidence covers them.
- Design: matches Design 1 — two exported pure functions, index built once per `matches()` call, `Match` gains `terms`, `hits`, `focus`, `ID_PREFIX`/`ID_EXACT` as decided, label with `flex_none`. No glossary `Avoid:` word misused ("pane id" appears only for real pane ids).
