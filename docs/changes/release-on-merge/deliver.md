# Delivery account: release-on-merge

Plan: `docs/changes/release-on-merge/plan.md`, accepted 2026-12-18, `Delivery: autonomous`, `Codex: no`. The plan critique by a fresh Claude raised 17 findings; all were fixed before acceptance.

## Behaviour delivered

- Every merge to `main` runs the Release workflow (`.github/workflows/release.yml`). A read-only `check` job ("Check before release") runs `npm ci`, `npm run lint` and `npm test` without the token. The `release` job needs it, checks out `main` afresh, runs no npm command, and runs `node script/semver/bin/release.js` with `GH_TOKEN`.
- The script, a Node port of mvpa.css's `script/semver/` (`shell`, `level`, `version`, `fragment`, `release`, `stamp`, `repository`), stamps `package.json`, both version fields of `package-lock.json` and `CHANGELOG.md` from the fragments in `changelog.d/` in a `Release X.Y.Z` commit (`[skip ci]`). It tags the commit `X.Y.Z` (no `v` prefix), pushes branch and tag with `git push --atomic`, and creates a GitHub Release with the version's CHANGELOG section. No fragment means a patch; the highest fragment level wins. A rejected push retries from the new `main`, at most 3 times, and the final error carries git's last refusal.
- Signed (annotated) tags are read at their commit. A `CHANGELOG.md` version newer than the newest tag and with no tag is backfilled at the first first-parent commit whose `package.json` holds it.
- A branch adds `changelog.d/<branch-slug>.md` (format in `changelog.d/README.md`). `npm test` refuses a bad fragment and a `CHANGELOG.md` heading newer than `package.json`.
- `AGENTS.md` (Releases section), `CHANGELOG.md` line 5 and `GLOSSARY.md` (Backfill point, Fragment, Level, Release commit, Release point) describe the flow. This PR's own fragment is `minor`, so its merge releases 0.6.0.

## Evidence

- `npm test`: 224 pass, 0 fail, at `b00d5a3`.
- `npm run lint`: clean, at `b00d5a3`.
- Clone dry run at `b00d5a3`: a bare scratch origin cloned from GitHub (`main` at `1d53091`, signed tags 0.1.0–0.5.1), this branch merged with `--no-ff`, a `gh` shim listing the real Releases. The run printed `released 0.6.0`. It accepted the signed 0.4.0, 0.5.0 (`37f61d6`) and 0.5.1 (`1d53091`) tags, tagged 0.6.0 on a `Release 0.6.0` commit that changes only `CHANGELOG.md`, `package.json`, `package-lock.json` and the deleted fragment, and made one `gh release create 0.6.0` call with the full section. A second run printed `nothing to release`.
- Backfill dry run at `70dfedd`, before 0.5.0 and 0.5.1 were tagged: 0.5.0 tagged at `37f61d6` and 0.5.1 at `1d53091`, each GitHub Release with its full CHANGELOG section, then 0.6.0 released.
- A fragment with `level: huge` made `npm test` fail.

## Review outcome

- Round 1 (`70dfedd`): 1 Important and 3 nits. The Important finding: dependency code ran on the same runner as the token step. Fixed by the separate read-only check job; the nits by `Level#isMinor`, a named stamp error and a plan line.
- Round 2 (`af4cf37`): 2 nits, fixed (the last push refusal in the error; the check job renamed).
- Round 3 (`b00d5a3`): no finding. `review.md` committed in `3f699ff`.

## Limitations

- Prerequisite before merge: Etienne adds GitHub Actions as a bypass actor on the `main` ruleset (id 28605039). Check: `gh api repos/eirvandelden/herdr-space-finder/rulesets/28605039 --jq .bypass_actors` lists `Integration` 15368. Today the list is empty, and the release push would be refused three times.
- Etienne tagged 0.5.0 and 0.5.1 by hand during the delivery, at the commits the backfill chose. The first real run releases only 0.6.0; the backfill path is proven by `test/semver_backfill.test.js` and the earlier dry run, not on GitHub.
- `gh` and GitHub were faked in the dry runs. The first real Release run is the first proof against GitHub.
- Merges done by `GITHUB_TOKEN` (Dependabot auto-merge) start no Release run; they ship with the next merge or a manual `workflow_dispatch`.
- The main checkout's uncommitted `package-lock.json` edit will conflict with the first release commit; discard it after the first release.
