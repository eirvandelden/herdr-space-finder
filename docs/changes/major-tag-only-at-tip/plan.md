# Plan: Move a major tag only at the tip of main

Author: Claude (plan stage) for Etienne van Delden. Status: accepted (2026-12-29). Type: chore. Delivery: autonomous. Codex: no.

## Problem

The Release workflow cannot cut a release when a major tag must move to a release commit that is older than the tip of `main` and a workflow file changed between that commit and the tip. `Repository#reconcile` moves the major tag of every major to the newest release of that major. GitHub refuses that tag push from `github.token`: "refusing to allow a GitHub App to create or update workflow `.github/workflows/release.yml` without `workflows` permission". The run fails before it cuts the new release, and every later run fails the same way.

Evidence: release run 50823963402 on 2026-12-21 failed while it created major tag `0` at release `0.8.0` (9103c27). After Etienne pushed tag `0` by hand, the rerun published `0.9.0` and moved `0` to the tip (ec16265) without an error. A tag at the tip of `main` works; a tag at an older commit fails.

## Proposed outcome

A release run never pushes a major tag to a commit that is not the tip of `main`. It skips that move, prints one line per skipped move that names the tag and the reason, and goes on to cut the release. The next release of that major moves the tag, because that release commit is the tip when the run moves it.

## Affected users and systems

- The Release workflow of this repository (`script/semver/repository.js`).
- appkit carries the same reference in Ruby (`script/semver/repository.rb`). Its own plan makes the same change, so both references keep the same behaviour.
- A clone that follows major tag `0` sees it move at the next release, as today.

## Constraints

- No personal access token and no `workflows` permission for the Release job.
- The behaviour, and the text and stream of the skip line, stay identical to appkit's copy (`docs/changes/major-tag-only-at-tip/plan.md` in appkit).
- `script/semver/` imports only `node:` modules: the release job installs nothing.
- No new dependency, no workflow file change, no deployment change. The change needs no permission under playbook rules 8, 9, 11, 12 or 13.

## In scope

- The rule: the release creates or moves a major tag only when the target commit is the tip of `main` at that moment. Otherwise it skips the tag and prints one line that names the tag and the reason.
- The same rule on both paths that move a major tag: `reconcile` (every major) and the move after a new release.
- Tests in `test/semver_repository.test.js`, `test/semver_release_acceptance.test.js` and `test/semver_bin.test.js`.
- `GLOSSARY.md`: the **Major tag** entry states when the release sets it.
- One `patch` fragment, `changelog.d/major-tag-only-at-tip.md`.
- `AGENTS.md`, section Releases: the major tag line states the new rule and the manual path for an old major whose tag is missing (default chosen in auto mode; see Design decisions).

## Out of scope

- Version tags (`X.Y.Z`) that `#repair` pushes at older release points. They can hit the same refusal; that is a separate change.
- A personal access token or the `workflows` permission (rejected).
- Backfilling major tags of old majors. An old major whose tag is missing never gets one from the release.
- appkit's copy: its own plan in its own repository.
- `.github/workflows/release.yml`.

## Acceptance criteria

- The newest release of major 1 is `1.1.0`, and a later merge is the tip of `main`: `reconcile` pushes no tag `1` and prints on standard error `major tag 1 not moved: release 1.1.0 (<sha7 of 1.1.0>) is not the tip of main (<sha7 of the tip>); the next 1.x release sets it`.
- GitHub refuses every major tag push at a commit that is not the tip, and the newest release of major 1 is behind the tip: `publish` still releases the next version, prints the skip line, and moves tag `1` to the new release commit at the tip.
- Two fragments release `2.0.0` while major 1's newest release `1.0.0` is behind the tip: origin has tag `2` at the `2.0.0` release commit and no tag `1`, and the run prints the skip line for `1.0.0`.
- The newest release `1.1.0` is the tip of `main` and tag `1` is stale: `reconcile` moves tag `1` to `1.1.0` and prints nothing.
- Tag `1` already points at the newest release of major 1, which is not the tip: `reconcile` pushes nothing and prints nothing.
- Another merge reaches origin's `main` after the run fetched it, and before `reconcile` moves a major tag: the run sees the new tip and skips the tag.
- Another merge reaches origin's `main` after the atomic release push, and before the move of the new release's major tag: the run skips the tag, prints the skip line, and still creates the GitHub Release.
- The release script prints the skip line on standard error; standard output still holds only `released X.Y.Z`.

## Decisions

- Rule: the release creates or moves a major tag only when the target commit is the tip of `origin/main` at that moment; otherwise it skips the tag and prints one line that names the tag and the reason, and the next release of that major sets it — GitHub refuses a `github.token` tag push at an older commit once a workflow file changed after it.
- No personal access token, no `workflows` permission — rejected alternative; the token stays as narrow as it is.
- Same rule in both references, with a `patch` fragment in each — the copies stay identical.
- Confirmed by Etienne (2026-12-29): an old major whose major tag is missing or stale prints its skip line on every run, and the AGENTS.md manual repair (a normal push for a missing tag, force-with-lease for a moved one, from a feature worktree) is the documented path — no reason given.
- Confirmed by Etienne (2026-12-29): the tip is read from origin with `ls-remote`, one extra round trip per release, not from local `HEAD`, as in appkit's plan — no reason given.

## Open questions

None.

## Design

### Domain terms

- **Release commit**, **release point**, **backfill point**: as `GLOSSARY.md` defines them, unchanged.
- **Major tag**: the glossary entry changes from "the bare tag `N` that points at the newest release `N.y.z`" to "the bare tag `N` that follows the newest release `N.y.z`; the release sets it only when that release commit is the tip of `main`".
- **Tip of main**: the commit that origin's `refs/heads/main` points at, as `git ls-remote` reports it right before the major tag push. A local ref (`HEAD`, `refs/remotes/origin/main`) is only the state at the last fetch or push. Plain words in this plan, not a new glossary term.
- **Skip line**: the one line a skipped major tag prints. Plain words in this plan, not a new glossary term.

### Diagrams

Before:

```mermaid
sequenceDiagram
  participant P as publish
  participant M as moveMajorTag(version, onlyWhenStale)
  participant O as origin
  P ->> O : fetch, reset --hard origin/main
  P ->> M : reconcile, once per major (onlyWhenStale true)
  M ->> O : ls-remote --tags refs/tags/N
  alt remote tag at the release commit
    M -->> P : return
  else
    M ->> O : push --force refs/tags/N (refused at an older commit)
  end
  P ->> M : released (onlyWhenStale false), no ls-remote
  M ->> O : push --force refs/tags/N
```

After:

```mermaid
sequenceDiagram
  participant P as publish
  participant M as moveMajorTag(version)
  participant O as origin
  participant L as log
  P ->> O : fetch, reset --hard origin/main
  P ->> M : reconcile, once per major
  M ->> O : ls-remote origin refs/heads/main refs/tags/N refs/tags/N^{}
  O -->> M : tip and major tag commit, one round trip
  alt major tag already at the release commit
    M -->> P : return, no line
  else release commit is not the tip
    M ->> L : major tag N not moved: release X.Y.Z (sha7) is not the tip of main (sha7)
  else release commit is the tip
    M ->> O : tag -f, push --force refs/tags/N
  end
  P ->> M : released, after the atomic push (same flow)
```

```mermaid
classDiagram
  class Repository {
    +constructor(options)
    +publish() Version
    +reconcile() void
    -moveMajorTag(version)
    -advertised(major) tip_and_tag
  }
  class ReleaseBin["bin/release.js"]
  ReleaseBin --> Repository : publish()
  Repository ..> log : writes each skip line
```

### Signatures

`Repository` (`script/semver/repository.js`): the checkout the run works in; owns every git and gh call. Public methods keep their names and return values. The constructor gains one option.

```js
/**
 * @param {{root?: string, branch?: string, runner?: {call: function(string[]): string},
 *          clock?: function(): Date, log?: function(string): void}} [options]
 *   log receives each skip line without a newline; default: (line) => process.stderr.write(`${line}\n`)
 */
constructor({ root, branch, runner, clock, log } = {})

/** @returns {void} repairs version tags, then sets each major tag whose newest release is the tip of main */
reconcile()

/** @returns {Version | null} unchanged; a skipped major tag never stops the release */
publish()
```

Private:

- `#moveMajorTag(version)` drops the `onlyWhenStale` flag. It reads the release commit (`rev-parse refs/tags/X.Y.Z^{commit}`), then `#advertised(major)`. It returns when the tag already points at the commit; it logs the skip line and returns when the tip is not the commit, with both short shas taken from that same read (the tip is read once); otherwise it runs `tag -f` and `push --force`, as today.
- `#advertised(major)` → `{tip, tag}`: one `git ls-remote origin refs/heads/<branch> refs/tags/<N> refs/tags/<N>^{}`, without `--tags` (that option hides `refs/heads`). `tag` is the peeled `^{}` entry when there is one, else the direct entry; each is `null` when absent. Match ref names exactly, not by suffix.
- `#remoteCommit(tag)` stays, for `#repair`.
- The comment above `#released` changes: a refused major tag push still fails the run, and the next run sets the tag when its release is the tip.

`bin/release.js` does not change: the default `log` writes the skip line to standard error; standard output keeps `released X.Y.Z` or `nothing to release`.

`Fixture` (`test/semver_fixture.js`) gains `printed = []` and `log = (line) => this.printed.push(line)`, as `created` records gh.

Skip line, exact text, on standard error, identical to appkit's: `major tag <M> not moved: release <X.Y.Z> (<sha7>) is not the tip of main (<sha7>); the next <M>.x release sets it`. `<M>` is the major, the first `<sha7>` the release commit and the second the tip, each the first 7 characters of the sha; `main` is `#branch`.

Not checked: herdr-space-finder is JavaScript; JSDoc and ESLint only.

### Complexity

With M majors merged on `HEAD`:

- `reconcile`: M `ls-remote` calls, as before; each now also returns the tip. No call added. At most one major tag push, because only one release commit can be the tip.
- `#released`: one `ls-remote` added, one network round trip per release.
- No new dependency; still only `node:` modules.

### Invariants

- A major tag push happens only when origin's `refs/heads/main`, read in the same `ls-remote` right before the push, equals the release commit. Enforced in `#moveMajorTag`, the only method that pushes a major tag.
- A major tag already at its newest release is never pushed again and prints nothing. Enforced by the early return before the tip check.
- A major tag never moves backwards. Enforced by `#refresh` and by the tip check: an older release is never the tip.
- Each skipped move writes exactly one line through `log` and never throws, so the release goes on. Enforced in `#moveMajorTag`.
- Version tags (`#repair`, the atomic push) behave as before.

### Alternatives

- **Local `HEAD` as the tip** (smallest change, no extra call): rejected. `HEAD` is the state at the fetch; a merge that lands after the fetch stays invisible, and the push is refused as today. The agreed rule says the tip "at that moment".
- **Re-check the tip after a refused push and turn the refusal into a skip**: rejected. It goes beyond the agreed rule and can log a refusal for another reason as a skip. A refused push fails the run as today, and the next run sets the tag.
- **Chosen: one `ls-remote` that returns the tip and the major tag together**, with a `log` option that defaults to standard error. It reads the remote at that moment, adds no call in `reconcile`, and keeps the production default real, as `runner` and `clock` do.

## Design decisions

- The tip is read from origin with `ls-remote`, in the call that already reads the major tag, not from a local ref — the agreed rule says "at that moment"; this adds one round trip per release only.
- The tip check runs after the "already set" check — a correct tag on an older major prints nothing on every run.
- `log` defaults to standard error, as appkit's `warn` does; tests inject `fixture.log` — the production default stays real, standard output keeps only the result line, and `node --test` stays quiet.
- The skip line is appkit's line, word for word, with the short shas of the release commit and the tip — both copies print the same line; tests build the expected line from `rev-parse`.
- `AGENTS.md` documents the manual repair for an old major whose tag is missing or stale, never with a plain `--force` (playbook rule 20). A missing tag: `git push origin <sha>:refs/tags/<M>`, where `<sha>` is `git rev-parse <X.Y.Z>^{commit}`. A tag at the wrong commit: `git push --force-with-lease=refs/tags/<M>:<old-sha> origin <sha>:refs/tags/<M>`, where `<old-sha>` is what `git ls-remote origin refs/tags/<M>` prints. Run it from a feature worktree, because the shared lefthook config's `no-push-to-main` pre-push hook refuses a push from a checkout on `main`. The same text as appkit's plan — Etienne confirmed this path; see Decisions.
- No dedupe of skip lines: each skipped move prints its line, so a retried attempt can print it again, and a line can come before the same run moves that tag at a new release — the job log stays a plain record of each decision, with no extra state.
- No new glossary term — "tip of main" and "skip line" are plain words here.

## Integration points

- GitHub: the `github.token` push of `refs/tags/<N>`, and `ls-remote` against origin.
- `.github/workflows/release.yml` runs `bin/release.js`; it does not change.
- appkit's `script/semver/repository.rb` makes the same change and prints the same skip line on standard error.

## Files that change

- `script/semver/repository.js` — `log` option, `#advertised`, the tip guard in `#moveMajorTag`, the flag dropped, the comment on `#released`.
- `test/semver_fixture.js` — `printed` and `log`.
- `test/semver_repository.test.js` — new tests; the `repository` and `withCalls` helpers pass `log: fixture.log`; the test "a rejected major tag push fails the run and the next run repairs it" becomes "a rejected major tag push fails the run and a reconcile at the tip repairs it", because in production the next run skips the tag and the next release moves it.
- `test/semver_release_acceptance.test.js` — both constructions pass `log: fixture.log`; the major release test gains the assertions on tag `1` and the skip line.
- `test/semver_backfill.test.js` — the `repository` helper passes `log: fixture.log`.
- `test/semver_bin.test.js` — a test for the skip line on standard error.
- `changelog.d/major-tag-only-at-tip.md` — the `patch` fragment.
- `AGENTS.md` — the major tag line in Releases.
- `GLOSSARY.md` — the **Major tag** entry.

## Order of work

1. Add `printed` and `log` to `Fixture`.
2. Write the regression test "a major tag behind the tip is skipped and the release still runs" with a runner that refuses a major tag push at a commit that is not origin's `main`. Run it; watch it fail on the refusal.
3. Add the `log` option, `#advertised` and the tip guard in `#moveMajorTag`; drop the flag; let `#released` use the same flow. Run the regression test; watch it pass.
4. Pass `log: fixture.log` at every `Repository` construction in the tests.
5. Add the other tests in the Proof list below.

## Proof

- `reconcile` skips a major tag behind the tip → `test/semver_repository.test.js` `reconcile skips a major tag whose release is not the tip`
- A refused push behind the tip no longer fails the release (regression, written first) → `test/semver_repository.test.js` `a major tag behind the tip is skipped and the release still runs`
- A major release leaves tag `1` unset behind the tip → `test/semver_release_acceptance.test.js` `two fragments release one major version`
- A stale tag moves when its release is the tip → `test/semver_repository.test.js` `reconcile moves a stale major tag to the newest release of its major` (existing; gains `printed` is empty)
- A correct tag behind the tip prints nothing → `test/semver_repository.test.js` `a major tag already at its release prints no skip line`
- A merge after the fetch is seen by `reconcile` → `test/semver_repository.test.js` `a merge between the fetch and the major tag push is seen`
- A merge after the atomic push skips the new release's tag and still creates the GitHub Release → `test/semver_repository.test.js` `a merge after the release push leaves the major tag and still creates the release`
- A release at the tip moves its own major tag → `test/semver_repository.test.js` `a release moves the major tag to its commit` (existing, unchanged)
- The skip line goes to standard error, and standard output keeps `released X.Y.Z` → `test/semver_bin.test.js` `bin/release.js prints the skip line on standard error`
- Invariant: the tip and the tag come from one `ls-remote` per major, enforced in `#advertised` → `test/semver_repository.test.js` `the tip and the major tag come from one ls-remote`
- Invariant: a major tag never moves backwards, enforced by `#refresh` and the tip check → `test/semver_repository.test.js` `a stale checkout never moves the major tag backwards` (existing, unchanged)

Per changed file, the unit tests expected (the same names as above):

- `script/semver/repository.js`: `reconcile skips a major tag whose release is not the tip`, `a major tag behind the tip is skipped and the release still runs`, `a major tag already at its release prints no skip line`, `a merge between the fetch and the major tag push is seen`, `a merge after the release push leaves the major tag and still creates the release`, `the tip and the major tag come from one ls-remote`; existing: `reconcile moves a stale major tag to the newest release of its major`, `a release moves the major tag to its commit`, `a stale checkout never moves the major tag backwards`, `a rejected major tag push fails the run and a reconcile at the tip repairs it` (renamed).
- `script/semver/bin/release.js` (unchanged code, new default path): `bin/release.js prints the skip line on standard error`.
- `test/semver_fixture.js`: no tests of its own (test helper).

Test setup: the existing `Fixture` (bare origin, real git, fake gh). The refusing runner is a `before` hook that throws `Shell.Failed("refusing to allow a GitHub App to create or update workflow")` on `push --force … refs/tags/<N>` when the local tag commit differs from `originGit("rev-parse", "main")`. A merge after the fetch is `advanceOrigin()` in a `before` hook on the first `ls-remote` that names `refs/heads/main`. A merge after the release push is `advanceOrigin()` on the first such `ls-remote` after the `--atomic` push. The bin test reuses the gh shim, answers `create` with exit 0, and reads standard output and standard error apart with `spawnSync`. Tests build the expected skip line from `fixture.git("rev-parse", …)`, cut to 7 characters.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (claude -p --model opus)

- The glossary entry for Major tag becomes false while the plan says it stays unchanged → fixed (the entry changes; `GLOSSARY.md` added to In scope, Domain terms, Files that change and Order of work)
- No test covers a skip inside `#released`, so an early return could drop the GitHub Release → fixed (new criterion, Proof line and test for a merge after the atomic push that asserts the version, the GitHub Release, the unmoved tag and the skip line)
- The never-moves-backwards invariant names the wrong guard → fixed (now enforced by `#refresh` and the tip check; the early return keeps only the prints-nothing invariant)
- "Prints one line" does not hold across retried attempts and a later move in the same run → fixed (outcome and invariant say one line per skipped move; Design decision for no dedupe; Risk line for a skip line before a move)
- The Proof list and the per-file list use different names for the same tests → fixed (one set of names; existing tests listed by name)
- Open questions says None while a default awaits Etienne → fixed (Design decision states that Etienne's accepted confirms the AGENTS.md default; it is also reported as a decision line)
- The existing test about a rejected major tag push claims the next run repairs it, which no longer matches production → fixed (renamed to say a reconcile at the tip repairs it; listed under Files that change)

### Round 2 (coordinator)

- The skip line did not match appkit's twin in text or stream → fixed (the exact text of appkit's skip line, given in Signatures, on standard error; the default `log` writes to standard error; acceptance criteria, Signatures, Design decisions, the bin test and Proof updated; the tip is read once and both shas come from that read)
- The AGENTS.md manual repair used a plain force push and did not say where to run it → fixed (a missing tag uses `git push origin <sha>:refs/tags/<M>`; a tag at the wrong commit uses `git push --force-with-lease=refs/tags/<M>:<old-sha> origin <sha>:refs/tags/<M>`; run from a feature worktree because `no-push-to-main` refuses a push from `main`)
- The header did not match appkit's → fixed (`Type: chore` and the Author line as in appkit's plan)
