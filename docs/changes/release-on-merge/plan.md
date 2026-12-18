# Plan: Release on merge

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-18). Type: chore. Delivery: autonomous. Codex: no.

## Problem

A merge to `main` releases nothing. A branch bumps `package.json` and writes a dated `CHANGELOG.md` section by hand, and Etienne tags and publishes each release by hand. Versions slip through: 0.5.0 (`37f61d6`) and 0.5.1 (`1d53091`) are merged and in `CHANGELOG.md`, but have no tag and no GitHub Release. `package-lock.json` still says 0.4.0.

## Proposed outcome

Every merge to `main` releases a semver version `X.Y.Z` (no `v` prefix): a `Release X.Y.Z` commit that stamps `package.json`, `package-lock.json` and `CHANGELOG.md`, a tag `X.Y.Z` on it, and a GitHub Release that holds its CHANGELOG section. A branch never edits `CHANGELOG.md` or the version; it adds one changelog fragment. The flow is the mvpa.css flow, ported to Node.

## Affected users and systems

- Etienne, and every agent that writes a branch here: they add a fragment instead of a version bump and a CHANGELOG section.
- People who install the mod by clone: they get a tag and a Release per merge.
- GitHub: a new `Release` workflow; the `main` ruleset (id 28605039) gets GitHub Actions as a bypass actor.
- Dependabot: its auto-merged PRs are released as patches (see Risks).

## Constraints

- The `main` ruleset requires a PR and the "Lint and test" check, and refuses non-fast-forward and deletion. Without a bypass actor the release push fails. **Prerequisite, done by Etienne before merge:** add GitHub Actions as a bypass actor on the `main` ruleset. Checked before merge: `gh api repos/eirvandelden/herdr-space-finder/rulesets/28605039 --jq .bypass_actors` lists `actor_type` `Integration` with `actor_id` 15368. If GitHub does not offer GitHub Actions as a bypass actor here, the delivery stops with a `Decision needed:` line (a deploy key is a new decision, not a silent fallback).
- No new dependency: Node stdlib only. The fragment front matter holds only `level:`, parsed without a YAML library. The workflow test reads `release.yml` as text.
- Approved permission (playbook rule 13): add `.github/workflows/release.yml`. No other workflow changes. Actions pinned by SHA as in `ci.yml`.
- `main.js` rules (QuickJS, single file, three imports) do not apply to the script: it runs on Node in CI. `test/single_file.test.js` checks only `main.js`.
- `npm test` globs `test/*.test.js`: test files stay flat in `test/`.
- Tags from the workflow are not signed; 0.1.0–0.4.0 are signed annotated tags.
- Leave the main checkout's uncommitted `package-lock.json` fix alone.

## In scope

- A Node port of mvpa.css's release script in `script/semver/`, entry `script/semver/bin/release.js`.
- A backfill step: each `CHANGELOG.md` version newer than the newest tag and with no tag gets a tag at the `main` merge commit that brought it, and a GitHub Release from its section.
- `.github/workflows/release.yml`: push to `main` plus `workflow_dispatch`.
- `changelog.d/README.md`, and this PR's own fragment `changelog.d/release-on-merge.md`.
- A test that parses every fragment in `changelog.d/`, so CI blocks a PR with a bad fragment.
- A test that every `## X.Y.Z` heading in `CHANGELOG.md` is at most the `package.json` version and that the `package.json` version has a heading, so CI blocks a PR that writes a release section by hand.
- Docs: `AGENTS.md` (how a branch records its change), `CHANGELOG.md` line 5, `GLOSSARY.md` terms.

## Out of scope

- A surface (breaking-change) check, or a Surface workflow for `keys.json` and the mod name.
- Computing the level from PR labels or conventional commits.
- A release PR with auto-merge, or tagging the merge commit without a Release commit.
- Signing tags from the workflow.
- Changing `ci.yml`, `dependabot-automerge.yml` or the ruleset (the ruleset bypass is Etienne's prerequisite, not part of the diff).
- Changing `main.js` or any mod behaviour.

## Acceptance criteria

- A merged PR with a `minor` fragment on 0.6.0 makes `main` end in `Release 0.7.0`, with tag `0.7.0`, a `## 0.7.0 - YYYY-MM-DD` section dated the run day in `CHANGELOG.md`, `0.7.0` in `package.json` and both version fields of `package-lock.json`, the fragment deleted, and a GitHub Release `0.7.0` that holds the section.
- A merge with no fragment releases the next patch.
- Fragments from several merges before one run share one release at the highest level, with Added, Changed and Fixed text joined in that order.
- A `major` fragment needs numbered `### Upgrading` steps; a lower level with `### Upgrading` is refused.
- A PR whose fragment has no front matter, an unknown level or an unknown section fails "Lint and test".
- A PR that adds `## 0.9.0 - 2027-01-04` to `CHANGELOG.md` while `package.json` says 0.8.0 fails "Lint and test".
- The first run on `main` tags 0.5.0 at `37f61d6` and 0.5.1 at `1d53091`, creates their GitHub Releases from their CHANGELOG sections, and then releases this PR's merge, with its `minor` fragment, as 0.6.0.
- A run with no commit after the latest release changes nothing.
- A push rejected because `main` moved retries from the new `main`, at most 3 times; a release commit that touches any other path is refused.

## Decisions

- Port the script to Node, same behaviour as mvpa.css — no new runtime in a JavaScript repository; tests stay on `node --test`, lint on ESLint.
- Add GitHub Actions as a bypass actor on the `main` ruleset and keep the mvpa.css flow (Release commit and tag pushed atomically to `main`) — identical flow to mvpa.css.
- Leave the surface check out — the mod's public surface is tiny; the PR author picks the level.
- Tags are `X.Y.Z`, never `vX.Y.Z` — Etienne's request.
- The first run releases 0.5.0, and also 0.5.1 now that it merged: backfill both, tagged at their merge commits (`37f61d6`, `1d53091`) — no reason given; matches where 0.1.0–0.4.0 sit.
- The script lives in `script/semver/`, entry `script/semver/bin/release.js`, as appkit does — no reason given.
- Keep `workflow_dispatch` — a manual rerun covers a merge that starts no workflow (a `GITHUB_TOKEN` auto-merge) and a stuck release.
- Check fragments in `npm test` — a bad fragment blocks the merge instead of failing the release after it.
- Autonomous delivery without Codex — hands-off delivery at lower token cost.
- Follow the one-to-one port design, with canonical JSON stamping and this CHANGELOG's notes style taken from the pure-core design — it stays diff-able against mvpa.css, which the "same behaviour" decision asks for.
- This PR's fragment is `minor`, so the first run releases 0.6.0 — release on merge counts as a new capability.

## Open questions

None.

## Design

### Domain terms

New terms, written to `GLOSSARY.md` on acceptance:

- **Fragment** — one pull request's changelog entry, `changelog.d/<branch-slug>.md`: front matter `level: patch|minor|major`, then `### Added`, `### Changed`, `### Fixed`, and for `major` only `### Upgrading`.
- **Level** — `patch`, `minor` or `major`, ranked in that order; the highest level among a release's fragments sets the bump.
- **Release commit** — a commit on `main` with subject `Release X.Y.Z` and body `[skip ci]`, made by the Release workflow.
- **Release point** — a version and the first-parent commit on `main` its tag belongs on: a release commit, the newest tag's commit, or a backfill point.
- **Backfill point** — for a `CHANGELOG.md` version newer than the newest tag and with no tag: the first first-parent commit on `main` whose `package.json` holds that version.

### Diagrams

Before: no release code. A branch bumps `package.json` and writes a dated `CHANGELOG.md` section; Etienne signs a tag and creates a GitHub Release by hand.

After:

```mermaid
classDiagram
  class ReleaseBin { bin/release.js }
  class Repository { +isUnreleased() +latestVersion() +fragments() +publish() +reconcile() }
  class Release { +plan(latest, fragments, date)$ +version +notes() +consumed() }
  class Fragment { +read(path)$ +level +sections +upgradingSteps +path +validate() }
  class Version { +parse(text)$ +bump(level) +compare(other) +toString() }
  class Level { +parse(name)$ +compare(other) +isMajor() +toString() }
  class Stamp { +versionIn() +versionSource() +lockSource() +changelogText() }
  class Shell { +call(command) }
  ReleaseBin --> Repository : publish
  Repository --> Shell : git, gh
  Repository --> Release : plans
  Repository --> Fragment : reads 0..*
  Repository --> Stamp : writes files with
  Release --> Version
  Release --> Fragment
  Fragment --> Level
  Version --> Level : bumps by
```

First run after this PR merges:

```mermaid
sequenceDiagram
  participant Bin as bin/release.js
  participant Repo as Repository
  participant Git as git
  participant Gh as gh
  Bin ->> Repo : publish()
  Repo ->> Git : fetch, reset --hard origin/main
  Repo ->> Git : release commits, tags, first-parent log -- package.json
  Repo ->> Gh : release list (0.1.0 to 0.4.0)
  Repo ->> Git : tag 0.5.0 at 37f61d6, push tag
  Repo ->> Gh : release create 0.5.0 (section from 37f61d6:CHANGELOG.md)
  Repo ->> Git : tag 0.5.1 at 1d53091, push tag
  Repo ->> Gh : release create 0.5.1
  Repo ->> Git : rev-list 1d53091..HEAD > 0, so unreleased
  Repo ->> Git : rm fragment, stamp 3 files, commit (checks ran in the check job)
  Repo ->> Git : push --atomic main + tag 0.6.0
  Repo ->> Gh : release create 0.6.0
```

### Signatures

One JS module per Ruby class, same method names, by a fixed table: `snake_case` → `camelCase`, `x?` → `isX()`, `<=>` → `compare()`, `to_s` → `toString()`, `private` → `#private`, constants → `static` fields, `Shell::Failed` → `Shell.Failed`, `Fragment::Invalid` → `Fragment.Invalid`, keyword arguments → one options object. ESM, synchronous (`spawnSync`), imports only `node:child_process`, `node:fs`, `node:path`. Types are JSDoc comments.

- `script/semver/shell.js` — `Shell`: runs a command in a directory, returns stdout only, throws `Shell.Failed` (with stderr in its message) on a non-zero status. `constructor(root = process.cwd(), {env = process.env} = {})`, `call(command: string[]): string`. The `env` option lets the test fixture run git with a clean config.
- `script/semver/level.js` — `Level`: one of patch, minor, major, ranked. Also exports `Invalid` (the fragment error), so `level.js` and `fragment.js` never import each other; `fragment.js` re-exports it as `Fragment.Invalid`. `static parse(name): Level` (throws `Invalid`), `compare(other): number`, `isMinor(): boolean`, `isMajor(): boolean`, `toString(): string`.
- `script/semver/version.js` — `Version`: a semantic version that bumps itself. `static parse(text): Version` (throws `RangeError`), `bump(level: Level): Version`, `compare(other): number`, `toString(): string`.
- `script/semver/fragment.js` — `Fragment`: one PR's changelog entry, validated on read. `static read(path): Fragment` (throws `Fragment.Invalid`), getters `level`, `sections`, `upgradingSteps`, `path`, `validate(): void`. The front matter accepts only `key: value` lines (one pair of matching quotes stripped) and blank lines; any other line is "not a mapping"; `level` is required; other keys are ignored, as YAML would. No `overrides`.
- `script/semver/release.js` — `Release`: the next version and its notes; pure. The heading date is formatted from `getFullYear`, `getMonth` and `getDate` (local parts, never `toISOString`). `static plan({latest, fragments, date}): Release`, getter `version`, `notes(): string`, `consumed(): string[]`.
- `script/semver/stamp.js` — `Stamp` (frozen object): the files a release writes in this repository. `VERSION_PATH = "package.json"`, `LOCK_PATH = "package-lock.json"`, `CHANGELOG_PATH = "CHANGELOG.md"`, `PATHS`. No `CHECKS`: the workflow runs `npm test` and `npm run lint` in a separate read-only `check` job without the token (see Design decisions). `versionIn(source): string`, `versionSource(source, version): string`, `lockSource(source, version): string`, `changelogText(text, release): string` (refuses any line that starts with `## X.Y.Z ` for the version, whatever its date).
- `script/semver/repository.js` — `Repository`: the checkout the run works in; owns every git and gh call. `constructor({root = process.cwd(), branch = "main", runner = new Shell(root), clock = () => new Date()} = {})`, `isUnreleased(): boolean`, `latestVersion(): Version`, `fragments(): Fragment[]`, `publish(): Version | null`, `reconcile(): void`. Private methods are verbatim ports, plus `#releasePoints`, `#backfillCommits`, `#changelogVersions`, `#firstHolders`, `#remoteCommit`.
- `script/semver/semver.js` — re-exports the seven modules.
- `script/semver/bin/release.js` — `new Repository().publish()`, prints `released X.Y.Z` or `nothing to release`.

Changes against `repository.rb`, nothing else:

1. `isUnreleased` and `reconcile` iterate `#releasePoints()` instead of `release_commits`.
2. `#repair` reads the remote tag's commit through `#remoteCommit(tag)`: `git ls-remote --tags origin refs/tags/T refs/tags/T^{}`, last line's first field. A signed (annotated) tag so resolves to its commit, not its tag object. mvpa.css's check would refuse 0.1.0–0.4.0.
3. `#commit` writes `package-lock.json` too.
4. `#releasePoints()`: `[sha, version]` pairs from `#backfillCommits()` then `#releaseCommits()`, one per version (a release commit wins), sorted by version.
5. `#backfillCommits()`: the newest tag is the maximum by `Version.compare` over the parsed `git tag --list` output (never text order: 0.10.0 is newer than 0.9.0). Its commit (`git rev-list -n1 refs/tags/<newest>`) is a point, plus, for each `CHANGELOG.md` version newer than the newest tag, its backfill point found by `#firstHolders`: `git log --first-parent --reverse --format=%H refs/tags/<newest>..HEAD -- package.json`, then `git show <sha>:package.json` oldest first until each wanted version is found. A wanted version with no holder throws before any push. With no tag at all there is no newest-tag point, the log covers the whole first-parent history, and every `CHANGELOG.md` version is wanted.
6. `#section(changelog, version)`: the text from the line `## <escaped version> - ` up to the next line that starts with `## `, or the end of the text, trimmed: `new RegExp("^## " + escaped + " - [\\s\\S]*?(?=^## |(?![\\s\\S]))", "m")`. A plain `$` with the `m` flag would stop at the first line end.
7. Every git call of the release passes `-c core.hooksPath=/dev/null`, so no hook a dependency could plant runs while the token is present.

Not ported from mvpa.css's behaviour, on purpose:

- Notes put a blank line under each `###` heading and between sections, as this repository's `CHANGELOG.md` does: `## X.Y.Z - YYYY-MM-DD`, blank, `### Added`, blank, joined fragment text, and so on; `### Upgrading` steps renumbered.
- JSON stamping: `JSON.stringify(JSON.parse(text), null, 2) + "\n"` must equal the text, or the stamp throws (a hand-edited file stops the release, it never gets reformatted). Then set `version` (and for the lock, `packages[""].version`) and stringify again. Both files round-trip today.

Not checked: JavaScript; this repository has no type checker. ESLint runs on every file.

### Complexity

Per attempt (at most 3), with F fragments, R release points to repair, K first-parent commits since the newest tag that changed `package.json`:

- Steady state: about 19 + F git calls, 1 `gh release list`, 1 `gh release create`; the checks run once in the `check` job.
- Backfill pending: plus 1 log and up to K `git show`; R × (ls-remote, update-ref, push, show) and R × `gh release create`.
- First run here: R = 2, K = 2: about 36 + F git calls and 4 gh calls. Every later run pays 3 extra git calls for the boundary (newest tag's commit).

### Invariants

- A remote tag `X.Y.Z` points at the release point for `X.Y.Z`; enforced by the `#repair` guard on the peeled commit and by `#isPushed`.
- A release commit and its tag reach `origin` together or not at all; enforced by `git push --atomic` and `#rollback`.
- Every release point newer than the newest GitHub Release gets a tag and a GitHub Release, oldest first, before a new release is cut; enforced by `publish` calling `reconcile` before `#attempt`.
- A backfill tags a version only at the first first-parent commit whose `package.json` holds it; a version with no such commit stops the run before any push; enforced by `#firstHolders`.
- Stamping changes only the root version values of `package.json` and `package-lock.json`; enforced by the canonical check in `Stamp`.
- The release commit holds only `Stamp.PATHS` and `changelog.d/`; enforced by `#verifyCommit`.
- A version heading never appears twice in `CHANGELOG.md`, whatever its date; enforced by `Stamp.changelogText`.
- No `CHANGELOG.md` heading is newer than the `package.json` version, so a backfill always finds a holder; enforced by `test/semver_changelog_versions.test.js` in "Lint and test".
- No dependency code runs while the token is present; enforced by `release.yml` (checks in a separate read-only `check` job; the `release` job needs it, checks out afresh and runs no npm command) and `core.hooksPath=/dev/null` on the release's git calls.
- Every fragment on a PR parses before merge; enforced by `test/semver_fragments.test.js` in "Lint and test".
- One release runs at a time, and only the release step holds the token; enforced by `release.yml`.

### Alternatives

- **One-to-one port (chosen).** Diff-able against mvpa.css; the backfill extends `reconcile`'s list of release points. Cost: `Repository` is about 230 lines.
- **Pure core with a thin adapter (rejected).** A pure `plan(facts)` with `History`, `Changelog`, `Checkout` and a free `publish()`. Faster tests and constant git calls, but nine modules, three output parsers, a fake checkout that can drift from real git, notes for a repaired version read from HEAD, and no side-by-side reading with mvpa.css.
- **Copy the Ruby script as is (rejected in the brainstorm).** Two languages and two test runners.

## Design decisions

- `Repository` is about 230 lines, over the playbook's ~100-line class target. Side chosen: faithfulness to mvpa.css (`repository.rb` is 172 lines, built the same way), per the "same behaviour" decision.
- This PR's own fragment is `level: minor` under `### Added`, so the first run releases 0.6.0 after the backfill (Etienne's choice, see Decisions).
- Fragments are ordered by when each was added (`git log --diff-filter=A`), as in mvpa.css.
- The release date is the runner's local date (UTC in Actions), as mvpa.css's `Date.today`, formatted from local date parts.
- The token goes into the remote URL only in the release step, as in mvpa.css (not appkit's `extraheader`).
- Deviation from "same behaviour as mvpa.css": the checks (`npm test`, `npm run lint`) run in a separate read-only `check` job on its own runner, which the `release` job needs, without the token, on the tree before the stamp, instead of inside the release on the stamped tree. Side chosen: security. mvpa.css has no ruleset bypass; here the token can push past the `main` rules, and Dependabot auto-merges devDependency code that `npm test` and ESLint run. The stamp changes only version values and `CHANGELOG.md` text, which the canonical JSON guard and `#verifyCommit` check.
- The test fixture tags 1.0.0 at its initial commit, pushes the tag and lists 1.0.0 as a published GitHub Release, so the ported mvpa.css assertions keep their values.

## Integration points

- GitHub Actions: `GITHUB_TOKEN` with `contents: write`; `actions/checkout` and `actions/setup-node` pinned to the SHAs in `ci.yml`.
- `gh release list` and `gh release create --verify-tag` (preinstalled on `ubuntu-latest`).
- The `main` ruleset (id 28605039): GitHub Actions must be a bypass actor (Etienne's prerequisite).
- Dependabot auto-merge: its merges are done with `GITHUB_TOKEN` and start no workflow; the next run (merge or `workflow_dispatch`) includes them.

## Files that change

- `script/semver/{shell,level,version,fragment,release,stamp,repository,semver}.js` — new: the port.
- `script/semver/bin/release.js` — new: the entry.
- `.github/workflows/release.yml` — new: the Release workflow (push to `main`, `workflow_dispatch`, `concurrency: release`, `cancel-in-progress: false`). A `check` job with `contents: read` runs `npm ci`, `npm run lint` and `npm test`. A `release` job with `needs: check` and `contents: write` checks out `ref: main` afresh (`fetch-depth: 0`, `fetch-tags: true`, `persist-credentials: false`), runs setup-node without a cache and no npm command, sets the bot author, then one step with `GH_TOKEN` sets the remote URL and runs `node script/semver/bin/release.js`.
- `changelog.d/README.md` — new: the fragment format, ported without `overrides`; says the front matter is `key: value` lines only.
- `changelog.d/release-on-merge.md` — new: this PR's fragment (`minor`, `### Added`: each merge to `main` releases a version, a tag `X.Y.Z` and a GitHub Release).
- `test/semver_fixture.js` — new: the git fixture. Every git process runs with `GIT_CONFIG_GLOBAL` set to an empty temp file, `GIT_CONFIG_NOSYSTEM=1`, and `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, `GIT_OBJECT_DIRECTORY`, `GIT_COMMON_DIR` removed (lefthook runs `npm test` inside a git hook), plus local `user.name`, `user.email`, `commit.gpgsign false`, `tag.gpgsign false`, `core.hooksPath /dev/null`. Temp repo, bare origin, tag 1.0.0, a fake runner that records `gh` calls, npm-formatted JSON files.
- `test/semver_{version,level,fragment,release,stamp,repository,backfill,release_acceptance,release_workflow,fragments,changelog_versions,bin}.test.js` — new.
- `AGENTS.md` — a merge to `main` releases a version; a branch never bumps the version or edits `CHANGELOG.md`; it adds `changelog.d/<branch-slug>.md` with a `level`. Add the new terms to the Domain term list.
- `CHANGELOG.md` line 5 — a release is a tag `X.Y.Z` and a GitHub Release, cut by the Release workflow on each merge; 0.1.0–0.4.0 are signed tags made by hand.
- `GLOSSARY.md` — Fragment, Level, Release commit, Release point, Backfill point.
- `eslint.config.js` — only if a Node global the script needs is missing (none expected).

## Order of work

1. Write `test/semver_fixture.js` and `test/semver_release_acceptance.test.js` (two merged fragments, minor and major, end as `Release 2.0.0` on the bare origin with a tag and a recorded `gh release create`); run it, watch it fail.
2. `Version` and `Level`, with their tests.
3. `Fragment`, with its tests (mvpa.css's cases minus overrides, plus the front-matter parser).
4. `Release`, with its tests (order, joining, Upgrading renumbering, this CHANGELOG's blank lines).
5. `Stamp`, with its tests (real files round-trip, only version lines change, a non-canonical file refused, heading inserted once).
6. `Shell` and `Repository` (the verbatim port), with `test/semver_repository.test.js` ported from `repository_test.rb`; the acceptance test goes green.
7. `#remoteCommit`, `#releasePoints`, `#backfillCommits`, `#firstHolders`, with `test/semver_backfill.test.js`.
8. `script/semver/bin/release.js` and `semver.js`.
9. `changelog.d/README.md`, `changelog.d/release-on-merge.md`, `test/semver_fragments.test.js`.
10. `test/semver_changelog_versions.test.js`, `test/semver_bin.test.js`, `.github/workflows/release.yml` and `test/semver_release_workflow.test.js`.
11. `AGENTS.md`, `CHANGELOG.md` line 5, `GLOSSARY.md`.
12. `npm test`, `npm run lint`, then the clone dry run under Proof.

## Risks

- Without the ruleset bypass every run fails three times. The PR body names the prerequisite.
- Dependabot merges start no Release run; they ship in the next release as part of a patch with heading-only notes when no fragment came with them.
- A fragment-free merge releases a patch whose notes are only the heading, as in mvpa.css.
- `[skip ci]` skips CI on the release commit; only the run's own `npm test` and `npm run lint` check it.
- New tags are lightweight and unsigned.
- `gh release list --limit 200` stops seeing old Releases after 200 Releases, as in mvpa.css.
- The front-matter parser is stricter than YAML (no comments, lists or nesting).
- The ruleset bypass covers every workflow that holds a `contents: write` token, `dependabot-automerge.yml` included, not only the Release step.
- The main checkout's uncommitted `package-lock.json` edit conflicts with the first release commit; Etienne discards it after the first release, because the release stamps the lock.
- Rejected: copying the Ruby script, tagging the merge commit without a release commit, a release PR with auto-merge, Etienne tagging 0.5.0 by hand, a Surface workflow, levels from PR labels or conventional commits, the pure-core design.

## Proof

- A merged `minor` fragment releases the next minor with tag, CHANGELOG section, both JSON files, deleted fragment and GitHub Release → `test/semver_repository.test.js` `a minor merge releases the next minor and deletes the fragment` (asserts the `--notes` argument equals the new CHANGELOG section, blank lines included)
- A merge with no fragment releases the next patch → `test/semver_repository.test.js` `a merge without a fragment releases a patch`
- Fragments from several merges share one release at the highest level, Added, Changed, Fixed in order → `test/semver_release_acceptance.test.js` `two fragments release one major version` and `test/semver_release.test.js` `notes join sections in Added, Changed, Fixed order`
- A `major` fragment needs Upgrading steps; a lower level with Upgrading is refused → `test/semver_fragment.test.js` `a major fragment needs numbered Upgrading steps`, `Upgrading belongs to a major fragment`
- A bad fragment fails "Lint and test" → `test/semver_fragments.test.js` `every fragment in changelog.d parses`; check: a scratch commit with a fragment of level `huge` makes `npm test` fail
- A hand-written release heading fails "Lint and test" → `test/semver_changelog_versions.test.js` `no CHANGELOG heading is newer than package.json`, `package.json's version has a CHANGELOG heading`
- The first run tags 0.5.0 at its merge and 0.5.1 at its merge, creates both Releases, then releases 0.6.0 → `test/semver_backfill.test.js` `tags each untagged version at the merge that first holds it, then releases the next version` (asserts the full `--notes` of each backfilled version); check: the clone dry run below
- A run with nothing after the latest release changes nothing → `test/semver_repository.test.js` `a release commit tip releases nothing` and `test/semver_backfill.test.js` `a second run after the backfill releases nothing`
- A rejected push retries from the new `main`, at most 3 times; a stray path is refused → `test/semver_repository.test.js` `a push rejected by a race retries on the new main`, `three rejected pushes raise`, `the release commit holds only the stamped paths`
- Invariant: a remote tag on another commit stops the run, and a signed tag at its point is accepted, enforced by `#repair` → `test/semver_backfill.test.js` `an annotated tag at its point is accepted`, `test/semver_repository.test.js` `a tag on another commit stops the release`
- Invariant: a CHANGELOG version no `package.json` holds stops the run before any push, enforced by `#firstHolders` → `test/semver_backfill.test.js` `a version no package.json holds stops the run before any push`
- Invariant: the newest tag is chosen by version, and no tag means a full-history backfill → `test/semver_backfill.test.js` `0.10.0 is newer than 0.9.0`, `no tag yet backfills every CHANGELOG version`
- Invariant: the fixture never touches the real repository → `test/semver_repository.test.js` `the fixture ignores an inherited GIT_DIR`
- `bin/release.js` runs a release end to end → `test/semver_bin.test.js` `bin/release.js prints nothing to release on a released checkout` (a `gh` shim on `PATH`)
- Invariant: stamping changes only the version values, enforced by `Stamp` → `test/semver_stamp.test.js` `the real package files change only in their version lines`, `a hand-formatted package file is refused`
- Invariant: one release at a time, token only in the release step, checks in a separate read-only job, no npm command in the job that holds the token, every `uses:` pinned to a 40-hex SHA (replaces mvpa.css's third-party-only case, which would find nothing here), atomic push → `test/semver_release_workflow.test.js` (text checks, no surface case)
- Clone dry run (evidence, not a test): create a bare scratch origin, push `origin/main` to its `main` and every tag (local `main` is stale at `37f61d6`), assert its `main` is `origin/main`'s tip, clone it, run every git process with the fixture's clean config, merge this branch into its `main` with `--no-ff`, push, put a `gh` shim on `PATH` that answers `release list` with 0.1.0–0.4.0 and records `release create`, run `npm ci`, `npm test`, `npm run lint` and `node script/semver/bin/release.js`. Expected: origin tags 0.5.0 → `37f61d6`, 0.5.1 → `1d53091`, 0.6.0 → the `Release 0.6.0` commit; three recorded `release create` calls; `package-lock.json` at 0.6.0.

Per changed file, the unit tests expected:

- `script/semver/shell.js`: `call returns stdout only`, `a failed command throws with its stderr`.
- `script/semver/version.js`: `Version.parse refuses text that is not X.Y.Z`, `bump resets lower parts`, `compare orders by major, minor, patch`.
- `script/semver/level.js`: `Level.parse refuses an unknown level`, `major ranks above minor above patch`.
- `script/semver/fragment.js`: `needs front matter`, `front matter must be key: value lines`, `refuses an unknown section`, `refuses a repeated section`, `refuses text before the first heading`, `needs at least one section`, Upgrading cases.
- `script/semver/release.js`: `the heading date stays the local day at 00:30`, `no fragment means patch`, `highest level wins`, `notes heading carries the date`, `Upgrading steps renumber across fragments`, `consumed lists fragment paths`.
- `script/semver/stamp.js`: `versionIn reads the top-level version`, `lockSource sets both version fields`, `changelogText inserts before the first release heading`, `changelogText refuses a heading that exists`, `changelogText refuses the same version with another date`.
- `script/semver/repository.js`: ported `repository_test.rb` cases (latest version is the max of the file and the tags; fragments ordered by when they were added; reconcile repairs release commits oldest first; a missing GitHub Release is created; a stray path rolls back), plus the backfill cases above.

Test setup: a temp git repository with a bare origin per test (`node:fs` `mkdtempSync`), real git with a clean config (see the fixture), tag 1.0.0 published, a fake runner that records `gh` calls, a fixed clock (2026-02-03 at noon local time). No network.

---
Domain skills applied: software-design, object-oriented-design, dependencies (no new dependency), diagrams.

## Critique

### Round 1 (claude -p --model opus)

- The clone dry run copies the stale local `main` (`37f61d6`), so 0.5.1 would land on the dry-run merge → fixed (the dry run pushes `origin/main` and the tags to the scratch origin and asserts its tip first)
- Behaviour with no tag at all is undefined, and the ported fixture has no tag → fixed (no tag means a full-history backfill of every CHANGELOG version; the fixture tags and publishes 1.0.0 so ported assertions keep their values; test `no tag yet backfills every CHANGELOG version`)
- A hand-written CHANGELOG heading with no `package.json` bump passes CI and then stops every release → fixed (`test/semver_changelog_versions.test.js` in "Lint and test"; new acceptance criterion and invariant)
- The fixture inherits the global git config (commit and tag signing through 1Password, `fetch.prune`) and sets no identity → fixed (`GIT_CONFIG_GLOBAL` empty, `GIT_CONFIG_NOSYSTEM=1`, local identity, `commit.gpgsign` and `tag.gpgsign` false, through a `Shell` `env` option; the dry run uses the same config)
- `npm test` runs inside the lefthook pre-push hook, where an inherited `GIT_DIR` could point fixture git calls at the real repository → fixed (the fixture removes `GIT_DIR`, `GIT_WORK_TREE`, `GIT_INDEX_FILE`, `GIT_OBJECT_DIRECTORY`, `GIT_COMMON_DIR`; test `the fixture ignores an inherited GIT_DIR`)
- The ruleset bypass is untried, mvpa.css has no ruleset, and the bypass covers every `contents: write` workflow → fixed (a checkable prerequisite with the `gh api` command, a `Decision needed:` stop when GitHub Actions cannot be added, the scope widening under Risks)
- Auto-merged devDependency code runs `npm test` and ESLint inside the step that holds a token able to bypass the `main` rules → fixed (the checks move to an earlier workflow step without the token; the release's git calls run with no hooks; named as a deviation under Design decisions)
- The release date and a fixed test clock can differ by one day across time zones → fixed (local date parts only; the fixed clock is noon; test `the heading date stays the local day at 00:30`)
- The ported "every third-party action is pinned" case finds nothing here and fails → fixed (every `uses:` must end in a 40-hex SHA)
- "Newest tag" is undefined, and `git tag --list` sorts as text → fixed (maximum by `Version.compare`; test `0.10.0 is newer than 0.9.0`)
- The `Repository` constructor throws for `new Repository()` → fixed (root defaults to the working folder and the options object defaults to empty; `test/semver_bin.test.js`)
- The "heading never twice" invariant is not enforced, because mvpa.css compares the full heading with its date → fixed (`changelogText` refuses any `## X.Y.Z ` line for the version; test `changelogText refuses the same version with another date`)
- A naive JS port of the section regex stops at the first line end, so backfill notes would be heading-only → fixed (the regex is spelled out; the backfill test asserts each full `--notes`)
- `Level` and `Fragment` import each other → fixed (`Invalid` lives in `level.js`, re-exported as `Fragment.Invalid`)
- `Shell` returns stdout and stderr together, so a warning changes parsed values → fixed (stdout only; stderr goes into the `Shell.Failed` message)
- The main checkout's uncommitted lock edit conflicts with the first release commit → fixed (named under Risks: Etienne discards it after the first release)
- A new release's GitHub Release text is checked only by the call name → fixed (the repository test asserts that `--notes` equals the new CHANGELOG section)
