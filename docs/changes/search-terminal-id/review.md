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

## Round 2 — 2026-12-17 — b9bc7e0 (claude)

Base: `origin/main...HEAD` at `b9bc7e0`; working tree clean. New since round 1: `923523f` (one `terminals()` read per `matches()`, with a test) and `b9bc7e0` (RECIPE order). `npm test`: 82 pass, 0 fail. `npm run lint`: clean.

Round 1 nits: the double `terminals()` read is fixed (`923523f`); the RECIPE order is fixed (`b9bc7e0`). The other two still stand and are listed below.

### Important

None.

### Nit

- [ ] Nit: Proof names an extended `enter goes to the tab` that was never extended — `test/space_finder.test.js:210`. The plan's Proof says that test gets "no `pane.focus` call" added. The behaviour is proved by the new test `enter on a fuzzy-only row selects the tab with no terminal focus` (`:483`), which checks all of `calls.run`. Rename the Proof entry in `plan.md`, or extend the old test. → fixed (Prove that Enter on a fuzzy-only row focuses no pane)
- [ ] Nit: `idLabel` is a public method the plan did not sign — `mods/space-finder/main.js:445`. The plan's Signatures section says only "`render()` adds the id label". It has JSDoc. Record it in the plan's Signatures, or keep the label inline in `render()`. → fixed (docs: sign idLabel in the plan for search-terminal-id)

### Passes

- Bugs: no defect. `terminals()` is now read once and passed to both `live` and `terminalsByTab`; the new test counts reads through a getter on `fixture.terminals` and restores a plain data property afterwards, so `reset()` still works. `terminalsByTab` cannot loop: each terminal has one parent, and pane terminals are excluded from `kids`. `idMatch("")` fails the shape gate, so an empty query never id-matches. The best hit keeps the first of equal scores: exact, then pane terminal, then pane order.
- Security: `pane.focus` gets a pane id from `panes()`; no query text reaches `run`, `exec` or `hc`. Nothing found.
- Compliance: every file in "Files that change" changed as planned. The new test `matches reads the terminal list once` is not in Proof; it backs the Complexity claim "No new host reads" and closes a round 1 nit, so it fits the plan. All Proof tests exist except the naming gap above. No test weakened, skipped or deleted. Manual checks (focus lands in the pane, remote id, `herdr-app check`) are for delivery evidence.
- Design: matches Design 1. `ID_PREFIX`/`ID_EXACT`, `terminalsByTab`, `idMatch` as signed; `Match` and the `ctx` row carry `terms`, `hits`, `focus`; label uses `flex_none`. Glossary: "pane id" appears only for real pane ids, never for a terminal id.

## Round 3 — 2026-12-17 — 6450cef (claude)

Base: `origin/main...HEAD` at `6450cef`; only `review.md` is uncommitted. New since round 2: `8c97fcd` (`enter goes to the tab` asserts no `pane.focus` call) and `6450cef` (plan signs `SpaceFinder#idLabel(t, r)`). `npm test`: 82 pass, 0 fail. `npm run lint`: clean.

Round 2 nits: both fixed. `test/space_finder.test.js:215` now extends `enter goes to the tab` as Proof names it. The plan's Signatures section now signs `idLabel`.

### Important

None.

### Nit

None.

### Passes

- Bugs: no defect. `idMatch` gates the bare part after the last `/`, so `vps/`, `/t5` and an empty query never id-match; a `/` query compares only the full id. `matches()` keeps the first of equal id scores, so the best hit is exact, then pane terminal, then pane order. `s` is the larger of fuzzy and id score, so an id-matched tab also matched by text keeps its id rank. `go()` runs `pane.focus` only when `focus` is set, and click goes through `go()`.
- Security: `pane.focus` gets a pane id read from `panes()`; no query text reaches `run`, `exec` or `hc`. Nothing found.
- Compliance: every file in "Files that change" changed as planned; nothing unplanned. Every acceptance criterion has its Proof test, and every named unit test exists. No test weakened, skipped or deleted. The manual checks (focus lands in the pane, remote id, `herdr-app check`) belong to delivery evidence.
- Design: matches Design 1. Every public function and method is signed in the plan: `terminalsByTab`, `idMatch`, `ID_PREFIX`, `ID_EXACT`, `idLabel`. No Law of Demeter breach beyond the existing host-data reads. No N+1: `panes()` and `terminals()` are read once per `matches()`. No glossary `Avoid:` word misused.
