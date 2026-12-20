# Delivery account: default-filter-fallback

## Behaviour delivered

- The finder opens on `blocked` when any tab is blocked, else on `done` when any tab is done, else on `all`. Tabs on every connected machine count, as the chip counts do.
- The cursor rule is unchanged: the current tab when the opening filter shows it, else the first tab row.
- The rule lives in the exported pure function `openingFilter(ws)` in `mods/space-finder/main.js`; `init()` calls it.
- `README.md`, `RECIPE.md` and `GLOSSARY.md` (new term "Opening filter") say the new order. `CHANGELOG.md` has a `0.6.0` section under `Changed`; `package.json` says `0.6.0`.

## Evidence

- `npm test`: 162 pass, 0 fail, on `8ab1143`.
- `npm run lint`: clean, on `8ab1143`.
- `herdr-app check mods/space-finder`: passed, on `8ab1143`.
- Integration tests open the finder with blocked and done, done only, the current tab done, a done tab on `vps`, and neither. Each opens on the filter the plan names.

## Review outcome

- Plan critique, round 1 (fresh Claude Opus): four findings, all fixed in `plan.md` before acceptance.
- Code review, round 1 (Claude reviewer, against `origin/main`, on `8ab1143`): no findings.

## Limitations

- Nobody opened the finder by hand in the running herdr-app. The proof is the stub-backed integration tests and `herdr-app check`.
- `package-lock.json` still says `0.4.0`, an existing drift left for a separate chore.
