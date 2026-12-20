# Review: default-filter-fallback

## Round 1 — 2026-12-20T13:06Z — 8ab1143

Base: origin/main. Uncommitted changes: none. `npm test`: 162 pass, 0 fail. `npm run lint`: clean.

No findings.

- Bugs: `openingFilter` reads tab status, the same field `matches()` counts for the chips, so the opening filter agrees with the chip counts. A done tab's space has a status, so its tree is busy and never folds under the earlier row. The cursor rule in `render()` is unchanged and covers a `done` opening.
- Security: no external input, no new host call, no secret.
- Compliance: every file in Files that change changed as planned; nothing unplanned. Every acceptance criterion and every test named in Proof exists and passes. The blocked test keeps its done tab through `threeSpaces({ blocked: true })` with `done = true`. No test was weakened, skipped or deleted. `package-lock.json` drift stays out of scope, as planned. The manual check in herdr-app (Order of work step 7) is for delivery evidence, not for this review.
- Design: `openingFilter(ws)` matches the signed signature, sits after `groupOf`, and is pure. `init()` calls it in one line; its doc comment changed as planned. No Law of Demeter issue, no glossary `Avoid:` word.
