# Delivery account: gallery-listing

## Behaviour delivered

- `RECIPE.md` at the repo root, in the six sections of Herdr's guide (`# Space finder`, What you see, How it behaves, Built from, Watch out, Done when). Watch out tells the person what the mod runs and reads: `git rev-parse` through `exec` in each space folder on each machine (5-second timeout), `hc machine ls --json`, the `workspace-chrome` icons, the shared keys `space.colors` and `space-finder.git`, and no HTTP request of its own.
- `preview.png`: a byte copy of `images/filter.png` (demo spaces only).
- `keys.json`: `{ "global": { "ctrl-shift-s": "mod.open:space-finder" } }`. `ctrl-shift-f` was dropped because Herdr binds it to `terminal.search` on Linux and Windows.
- `README.md`: names `ctrl-shift-s` and points to herdr.dev/mods and `RECIPE.md`.
- `CHANGELOG.md` in appkit's release shape: `## 0.2.0 - 2026-12-03` and a backfilled `## 0.1.0 - 2026-12-02`. `package.json` and `package-lock.json` at 0.2.0.
- `mods/space-finder/` and `test/` unchanged.

## Evidence and checks

- `npm test` (33 pass), `npm run lint`, `herdr-app check mods/space-finder`: pass, at 23fe27b.
- `cmp preview.png images/filter.png`: identical.
- `ctrl-shift-s`: no default in Herdr's guide or in the macOS app's default keymap strings; `keys.json` and the README agree.
- RECIPE.md and CHANGELOG.md headings in order; no `Unreleased`; version 0.2.0.

## Review outcome

Seven Claude review rounds with a claim-by-claim source check of `RECIPE.md`. Rounds 1 to 6 raised 21 findings (3 Important, 18 Nit), all fixed. Round 7: no findings. No Codex review (plan: `Codex review: no`).

## Limitations

- `ctrl-shift-s` was not pressed by hand in herdr-app: Etienne chose to record the key check as a limitation.
- Linux and Windows default keymaps were not checked: they are not on this Mac.

## After the merge

The Claude session that runs `/finish` runs, once `ship` reports the merge (approved in the plan):

1. `gh repo edit eirvandelden/herdr-space-finder --add-topic herdr-mod --description "Find the tab that needs you, from the keyboard. A mod for the Herdr desktop app."`
2. Signed tag `0.2.0` on the PR's `mergeCommit.oid` (`git tag -s -m 0.2.0 0.2.0 "$SHA"`, `git push origin 0.2.0`), checked with `git ls-remote --tags origin '0.2.0^{}'`. The existing tag `0.1.0` stays on `72d87cb`.
3. GitHub Releases `0.1.0` and `0.2.0` (latest), each with its CHANGELOG section as notes, `--verify-tag`.
4. Within the hour, check that herdr.dev/mods lists the space finder with its preview.
