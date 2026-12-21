# Delivery account: align-release-on-merge

Plan: `docs/changes/align-release-on-merge/plan.md`, accepted 2026-12-21, `Delivery: autonomous`, Codex no. Campaign `align-release-on-merge`, worker for coordinator t2hv.

## Behaviour delivered

This repository now releases the way appkit does. It is the JavaScript reference that herdr-golden-ratio, herdr-right-sidebar-layout and herdr-portrait-layout copy next.

- A merge with no fragment releases a patch that lists every commit subject since the last release point under `### Changed`, newest first.
- Each release, and each reconcile, moves the bare major tag (`0` here) to the newest release of its major.
- The Release workflow passes the token only through a masked http `extraheader` (`GIT_CONFIG_*`), never `git remote set-url`.
- The GitHub Release body is the CHANGELOG section without its heading line, or `Release X.Y.Z` when the section is empty.
- A new Changelog check workflow (`.github/workflows/changelog-check.yml`) runs `script/semver/bin/surface.js` on each pull request. It fails when the diff adds a mod (needs `minor`), removes a mod (needs `major`) or removes a shared key a mod writes (needs `major`) with a lower declared level. A fragment may waive one rule with `overrides:` and a non-blank reason. Deleting, lowering or invalidating a pending fragment also fails.
- Fragments are refused when nested, when not `.md`, when they hold a `## ` heading, or when an `### Upgrading` step refers to another step by number. An override for an unknown rule fails the check and `npm test`.
- A release push is retried only on a "fetch first" or "non-fast-forward" rejection of `main`. Any other refusal stops the run.
- Versions come from `tag --merged HEAD`, so a tag on an unmerged branch never counts.
- `bin/release.js` refuses to run unless `GITHUB_ACTIONS` is `true`.
- The test fixture drops every inherited `GIT_*` variable and `GITHUB_ACTIONS`.
- `changelog.d/README.md`, `AGENTS.md`, `GLOSSARY.md` and the fragment `changelog.d/align-release-on-merge.md` (`minor`) are updated.

## Evidence

- `node script/semver/bin/surface.js --base origin/main --head HEAD` on this branch: `Declared level: minor`, exit 0.
- Scratch clone, `mods/space-finder/mod.json` deleted with a `minor` fragment: `FAIL mods/space-finder/mod.json: removed content needs at least major, declared minor (mods)`, exit 1. With a `major` fragment: an `ok` line, exit 0.
- Scratch clone, the `setShared("space.colors", …)` call removed with a `patch` fragment: `FAIL mods/space-finder/main.js: removed shared:space.colors needs at least major, declared patch (shared)`, exit 1. With `overrides:` `shared: space.colors had no reader`: `overridden: space.colors had no reader (shared, mods/space-finder/main.js: removed shared:space.colors)`, exit 0.

## Check results

All recorded with `delivery-evidence` at `85faed8`:

- `npm test`: 344 pass, 0 fail.
- `npm run lint` (ESLint): clean.
- `herdr-app check mods/space-finder`: passed.
- No Brakeman or Bundler Audit: this is a JavaScript repository without a Gemfile.

## Review outcome

- Round 1 (Claude reviewer, at `96772b0`): 1 Important, 4 Nits.
  - Important, fixed: the plan's test "fragments are ordered by their newest add" was missing. It is now added, and it fails when the code reverts to `.at(-1)`.
  - Nit, fixed: `Parsers.sharedWrites` misread a key on the line after `setShared(` and read a `setShared` in a trailing comment as a write.
  - Nit, fixed: override lookups used `in`, so a rule id such as `constructor` counted as overridden. They now use `Object.hasOwn`, with tests. The same fix applies to `sharedKey`'s constant lookup.
  - Nit, fixed: the glossary terms were out of alphabetical order.
  - Nit, dismissed: the plan's Signatures section does not list the constructors. The plan is accepted and signs the static factories, as appkit does. Each constructor has its JSDoc in the code.
- Round 2 (Claude reviewer, at `85faed8`): no findings.

## Limitations

- The Release workflow changes run only on a merge to `main`. The fixture tests prove them against a bare origin and a fake `gh`, not against a real GitHub release.
- The Changelog check is not a required status check in the `main` ruleset. That is out of scope.
- The moving tag `0` needs the dotfiles installer fix (a forced tag fetch in `herdr_app_mod_pin`) merged first. This PR waits for that fix before it is marked ready.
- Surface rules see only file shapes. The author still declares the level for the finder's keys, the shape of a shared value and the look of the window.
