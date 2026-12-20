# Delivery account: hide-weak-search-matches

## Behaviour delivered

- With a query, the space finder hides a weak match: a tab with no terminal id match whose fuzzy score is under half the best fuzzy score of the query. Exactly half stays. An empty query hides nothing, and a one-letter query never hides a match.
- The best score spans the filter group and the other-filter group, so a strong match below the divider can hide a weak match above it.
- Chip counts count only the tabs that stay.
- A terminal id match is never hidden: `t117` still lists its fuzzy matches below the id match.
- The query `space` now shows "Herdr SpaceFinder" in the first rows. The scattered MySetup matches (folder name plus "Claude Code") no longer show.
- Docs: README, RECIPE, GLOSSARY (new term "Weak match", group definitions), the `main.js` comments, CHANGELOG 0.6.0 (Changed), `package.json` 0.6.0.

## Evidence

- Live check by Etienne in herdr-app: after a restart, `/space` shows "Herdr SpaceFinder" among the visible rows, and the MySetup folder shows Dotfiles only as a dimmed head, with none of its own tabs.
- Regression order: at `fdc6714` (tests only) the three regression tests and `test/strong.test.js` failed, and the guard tests passed. The fix at `f0ad469` turned them green.

## Check results

- `npm test`: 168 pass, 0 fail (155 existing, 13 new; no existing test changed).
- `npm run lint`: clean.
- `herdr-app check mods/space-finder`: check passed.
- No Brakeman or Bundler Audit: the repository has no Ruby.

## Review outcome

- Round 1 (Claude): 3 nits (comment wording and wrapping in `main.js`, README leaving out the id rule), all fixed.
- Round 2 (Claude): 1 nit (unused test helper options), fixed.
- Round 3 (Claude): no findings. Codex was not used (plan: `Codex: no`).

## Limitations

- A long abbreviation (5 or more letters) can fall under half of a near-literal match and be hidden. `hsfm` stays by 5 points; a guard test watches it.
- The live check covered one query by hand; other queries are covered by the stub tests only.
- `package-lock.json` still says version 0.4.0; it was already out of date before this change.
