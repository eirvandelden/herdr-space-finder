# Review: space-finder

## Round 1 — 2026-12-02T20:44Z — 0aa42f3

Diff: `main...HEAD` (10 commits), no uncommitted changes. Checks run: `npm test` (33 pass), `npm run lint` (clean), `herdr-app check mods/space-finder` (passed). The pre-push job from 0aa42f3 exits 1 when `herdr-app check` fails; the old `a && b || echo` form exited 0. 0aa42f3 is local only: `origin/space-finder` is at 10d643b.

Bugs: none found. `score`, nesting, dim headers, the earlier fold, the cursor rules and the git cache match the plan and its invariants.

Security: none found. `exec` takes an argument list, no shell. The auto-merge workflow checks the actor and the head repository and checks out no code.

Compliance: every acceptance criterion and every test named in `## Proof` exists and passes. Commit 0aa42f3 adds the planned `npm test` pre-push job and makes a failed `herdr-app check` block the push. The Proof check "with `main.js` broken on purpose, `lefthook run pre-push` fails" has no recorded result; put it in the PR body.

- [ ] Nit: `home()` and `learn()` are public methods the plan did not sign, and the code drops the plan's JSDoc types: no `@param`/`@returns` on `init`, `onKey`, `go`, `refresh`, `learn`, `home`, and no `Row` typedef although `pickable` names `Row[]`. The "none" row also carries a `query` field the plan's `Row` type lacks. The plan relies on these JSDoc types for the editor (`jsconfig.json`). — `mods/space-finder/main.js:105` → fixed (docs: type the finder's methods with JSDoc)
- [ ] Nit: `ci.yml` uses mutable tags (`actions/checkout@v7.0.1`, `actions/setup-node@v7`), while `dependabot-automerge.yml` pins its action by SHA. Pin both the same way; Dependabot updates either form. — `.github/workflows/ci.yml:11` → fixed (ci: pin the actions by commit SHA)

## Round 2 — 2026-12-02T20:52Z — eb9a673

Diff: `origin/main...HEAD` (13 commits), no uncommitted changes. New since round 1: 2a22bd2 (plan amendment), db51bc7 (JSDoc), eb9a673 (action SHAs). Checks run: `npm test` (33 pass), `npm run lint` (clean), `herdr-app check mods/space-finder` (passed). Both action SHAs match their tags (`actions/checkout` v7.0.1, `actions/setup-node` v7.2.0), checked with `gh api`. 2a22bd2, db51bc7 and eb9a673 are local only: `origin/space-finder` is at 0aa42f3.

Bugs: none found. db51bc7 changes comments only. The `Row` typedef matches every row that `rows()` builds, including the `ctx` fields from the spread.

Security: none found. Pinning both workflows by SHA closes the mutable-tag gap from round 1.

Compliance: the round 1 nits are fixed. The plan amendment in 2a22bd2 adds README work that the branch does not hold. The Proof check for the broken-`main.js` pre-push run still has no recorded result; put it in the PR body.

Design: no new public methods. `home()` and `learn()` now carry JSDoc types; the plan amendment does not sign them, which round 1 accepted as fixed.

- [ ] Important: plan steps 11 and 12 and the Proof line "README is ready to share" are not built. 2a22bd2 amends the plan to add a GIF (`images/space-finder.gif`), two stills (`images/filter.png`, `images/search.png`) and a README rewrite. No `images/` folder exists, and `README.md` last changed in c9ce6d8, before the amendment. Either build steps 11–12, or move them out of this change's plan into a follow-up. — `docs/changes/space-finder/plan.md:390` → fixed (docs: a README to share, with a GIF and stills of the finder)

## Round 3 — 2026-12-02T21:15Z — 85ef0c6

Diff: `origin/main...HEAD` (15 commits), no uncommitted changes. New since round 2: 8f43c8d (plan amendment: isolated capture instance) and 85ef0c6 (README rewrite, GIF, two stills). `origin/space-finder` is at 85ef0c6. Checks run: `npm test` (33 pass), `npm run lint` (clean), `herdr-app check mods/space-finder` (passed). Every frame of the GIF (21 s, 800×513, 554 KB) and both stills were inspected: only demo names show (`demo-shop`, `checkout-fix`, `notes`, `website`; tabs `api`, `review`, `checkout`, `tests`, `todo`), and the terminal path is `~/code/demo-shop/...`. No image holds text metadata. The isolated instance is gone: `$TMPDIR/sfdemo` does not exist and no `space-finder` link sits in `~/.config/herdr-app/mods/`.

Bugs: none found. README changes prose only. Its claims match the images and the code: `chk` finds `checkout` and `tests` in `checkout-fix`, Esc keeps the query, and the chips count per filter.

Security: none found. No real space, tab, user or host name leaks into the public images.

Compliance: the round 2 finding is fixed. Steps 11 and 12 are built, and the Proof line "README is ready to share" holds: the GIF and both stills exist, show demo names only, and the GIF is under 2 MB. The Proof check for the broken-`main.js` pre-push run still has no recorded result; put it in the PR body.

Design: no code change.

- [ ] Nit: plan step 11 still describes the demo set and key script that were not used. Step 11.1 names the worktree `demo-shop-checkout-fix` and the tabs `api`, `checkout`, `review`, `todo`; step 11.4 types `s` `f` `m`. The capture used `.worktrees/checkout-fix`, an extra `website` space, a `tests` tab, and the script `a`, `b`, `/`, `chk`, Esc, `a`, Down, Enter. The "Capture as run" decision records the script and the `tests` tab, but not the worktree name or the `website` space. Update steps 11.1 and 11.4 to the capture as run, so a retake from the plan gives the same images. — `docs/changes/space-finder/plan.md:396` → dismissed: deliver removes docs/changes/space-finder, so the plan steps are not kept; the capture as run is recorded in the images and the README
