# Plan: Align the release on merge with appkit, and add the surface check

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-21). Type: feature. Delivery: autonomous. Codex: no.

## Problem

Etienne's repositories release on merge in two ways that drifted apart. This repository holds the JavaScript reference, `script/semver/` from PR #7, and it differs from appkit's strategy, which is now the one strategy everywhere:

- A merge with no fragment releases a patch whose notes hold only the heading. appkit lists the commit subjects since the last release, so a reader of the CHANGELOG or the GitHub Release sees what changed.
- No bare major tag exists. appkit moves the bare major tag (for example `0`) to the newest release of that major.
- The Release workflow writes the token into the remote URL with `git remote set-url`. appkit passes it through a masked http `extraheader`, so it never sits in `.git/config`.
- A pull request author picks the level by hand, and nothing checks it. appkit's surface check fails a pull request whose diff changes the public surface with a lower level than the surface needs. No JavaScript port of that check exists, but four JavaScript repositories need one: this one, herdr-golden-ratio, herdr-right-sidebar-layout and herdr-portrait-layout.
- appkit refuses three fragments that this repository accepts: a nested fragment file, a `## ` heading in a fragment, and an `### Upgrading` step that refers to another step by number.

## Proposed outcome

This repository releases the way appkit does, and it is the JavaScript reference that the three herdr siblings copy byte for byte next, with only `stamp.js`, `rules.js` and its test `test/semver_rules.test.js` changed:

- A merge with no fragment releases a patch that lists every commit subject since the last release under `### Changed`.
- Each release, and each reconcile, moves the bare major tag to the newest release of its major.
- The token reaches git only through a masked http `extraheader`.
- A pull request runs the Changelog check. It fails when the diff adds or removes a mod, or removes a shared key a mod writes, with a lower level than that change needs. A fragment can override one rule with a written reason.
- The fragment rules match appkit's.

## Affected users and systems

- Etienne, as the author of pull requests here: a fragment's level is now checked, and a fragment may carry `overrides:`.
- People who install the mod by clone and symlink: they see commit subjects in a release with no fragment, and a bare major tag `0` that follows the newest `0.x.y` release. A clone that holds tag `0` must fetch tags with `--force` once origin moves it.
- Etienne's dotfiles installer (`~/Developer/dotfiles/install/utils.sh`, `herdr_app_mod_pin`), which pins this mod and two siblings by tag and fetches tags without `--force`.
- GitHub Actions: the Release workflow (`.github/workflows/release.yml`) and a new Changelog check workflow (`.github/workflows/changelog-check.yml`).
- The three herdr siblings, which copy `script/semver/`, the workflows and the `test/semver_*` files from this repository next. They wait for this change and re-pin to its merge commit. The copy is their own change, not this one.
- A person who runs `bin/release.js` by hand: it now refuses outside GitHub Actions.

## Constraints

- Campaign `align-release-on-merge`, decided by Etienne on 2026-12-20 (brainstorm `~/.agents/campaigns/align-release-on-merge/brainstorm/herdr-space-finder.md`): appkit's strategy at `0cb84023c87ea232c4c08da721861751e8a55812` is the reference; same paths as the reference; only `stamp` and `rules` and the test helper lines that name the version file may differ per repository; every other difference is a named deviation.
- No new dependency. The scripts import only `node:` modules, so the release job installs nothing. No YAML or glob library: the front matter parser and the glob matcher are written here.
- The release job holds the token and runs no dependency code (earlier decision, release-on-merge plan).
- `main.js` stays one file with host imports only. The semver code never touches `mods/`.
- Approved permissions: none needed. The change adds no dependency, no system tool, no migration and no deploy file. It edits `.github/workflows/release.yml` and adds `.github/workflows/changelog-check.yml`: playbook rule 13 covers these, and the campaign decision to adopt appkit's workflows is that approval.

## In scope

- The surface framework, ported from appkit to JavaScript: `check.js`, `finding.js`, `findings.js`, `rule.js`, `rules.js`, `parsers.js`, `surface_change.js`, `bin/surface.js`, and `.github/workflows/changelog-check.yml`, with tests.
- This repository's surface rules: a mod (its `mod.json`) and a shared key a mod writes.
- Parsers for the surfaces of all four herdr repositories, so the siblings copy `parsers.js` unchanged: file content, shared writes, and layout options.
- Fragment `overrides:` (rule id to a non-blank reason), checked against the known rule ids.
- The fragment refusals appkit has: a nested file, a `## ` heading, an `### Upgrading` step that refers to another step by number.
- A release with no fragment lists the commit subjects since the last release.
- The bare major tag moves after each release and in reconcile; the fetch is forced, so a moved tag never fails it.
- The Release workflow passes the token through a masked `extraheader`.
- A release push retries only when origin refuses `main` as "fetch first" or "non-fast-forward"; any other push failure stops the run.
- A file in `changelog.d/` that is not `README.md` and does not end in `.md` is refused, as is a nested one.
- Versions come from `tag --merged HEAD`, so a tag on another branch never counts.
- `bin/release.js` refuses to run unless `GITHUB_ACTIONS` is `true`.
- The test fixture drops every inherited `GIT_*` variable.
- `changelog.d/README.md`, `AGENTS.md` (Releases), `GLOSSARY.md` and this change's fragment.

## Out of scope

- The copy into herdr-golden-ratio, herdr-right-sidebar-layout and herdr-portrait-layout.
- Any change to appkit. The port-back of the copy-only fixes is its own appkit change (branch `align-release-on-merge`), outside this plan and outside both campaign ledgers.
- Making the Changelog check a required status check in the `main` ruleset.
- Surface rules for behaviour that no file shape shows: the finder's keys, the shape of a shared value, the look of the window. The author still declares those levels.
- The backfill and release-point logic, the canonical JSON stamp and the CHANGELOG style. They stay as they are.
- `mods/space-finder/main.js` and every other mod file.

## Acceptance criteria

- A pull request that deletes `mods/space-finder/mod.json` with a `minor` fragment fails the Changelog check with `FAIL mods/space-finder/mod.json: removed content needs at least major, declared minor (mods)`.
- The same pull request with a `major` fragment passes the check.
- A pull request that removes the `setShared("space.colors", …)` call fails the check with a `patch` fragment, and passes when its fragment adds `overrides:` with `shared: space.colors had no reader`. The check prints the override line.
- A pull request that adds a new mod, `mods/space-peek/mod.json`, with no fragment fails: with no fragment the declared level is `patch`, and adding a mod needs `minor`.
- A pull request that only edits `mods/space-finder/main.js` code, without a shared write change, passes with no fragment.
- A pull request that deletes a fragment already pending on `main`, or lowers its level, fails the check with a line that names the fragment.
- A fragment with an override for an unknown rule, such as `overrides:` `routes: x`, fails the check and `npm test`.

The release examples use the test fixture's numbers: it starts at `1.0.0`, tagged and published. In this repository the same rules give `0.x.y` and the major tag `0`; the first release after this change is `0.9.0`, because `main` is at `0.8.0` and this change's fragment is `minor`.

- A merge with no fragment after `1.0.0`, with the commit subjects `Fix the cursor` and then `Merge pull request #9`, releases `1.0.1` whose section reads `### Changed` with `- Merge pull request #9` and `- Fix the cursor`, newest first, as `git log` lists them.
- The GitHub Release `1.0.1` holds that section without its `## 1.0.1 - <date>` heading line, as appkit's does; the release title is the tag. A section with nothing under its heading gives the notes `Release 1.0.1`.
- After the release of `1.0.1`, the tag `1` points at the commit of `1.0.1` on origin.
- A reconcile on a repository whose tag `1` points at `1.0.0` after `1.1.0` was released moves `1` to the commit of `1.1.0`.
- The Release workflow never runs `git remote set-url`, masks the encoded token, and passes it in `GIT_CONFIG_VALUE_0`.
- A fragment at `changelog.d/nested/x.md`, a fragment with a `## Notes` line inside its `### Added` section, and a major fragment whose step says `as in step 2` are each refused. `npm test` fails on a nested fragment, so it never reaches `main`.
- A file `changelog.d/notes.txt` is refused by the release, the Changelog check and `npm test` with "changelog.d/notes.txt is not a fragment: a fragment is changelog.d/<slug>.md".
- A release push that origin refuses with a line `! [rejected] <ref> -> main (fetch first)` or `(non-fast-forward)`, whatever the padding between the columns, is retried on the new `main`. A push refused for any other reason stops the run on the first attempt: a tag that already exists on origin, or a server-side `! [remote rejected] … -> main (cannot lock ref …)`.
- A tag `1.5.0` that exists only on a branch never merged into `main` never sets the next version on `main`. A tag reached through a merged branch counts, as in appkit.
- `node script/semver/bin/release.js` on a laptop, without `GITHUB_ACTIONS=true`, prints "semver release runs only in GitHub Actions: it resets and cleans the checkout" and exits 1 before any git or gh call.
- The semver tests (release and surface) pass when run from a git hook that exports `GIT_DIR`, `GIT_INDEX_FILE` or `GIT_CONFIG_COUNT`.

## Flagged concerns

- The release-on-merge plan decided "Leave the surface check out" and "the token goes into the remote URL (not appkit's `extraheader`)". The campaign decisions of 2026-12-20 conflict with both. Side chosen: the campaign, which names a surface check for herdr mods and the masked `extraheader`.
- `Repository` is 253 lines today and grows by about 25, far over the playbook's ~100-line class target. Side chosen: keep it one class, as the earlier plan chose and as appkit's `Repository` is; a split would break the diff against appkit.
- The GitHub Release notes lose their `## X.Y.Z - date` heading line, a visible change to the release page. Side chosen: appkit's format (section body only, the title is the tag), because the strategy is appkit's.
- `parsers.js` ships `layoutOptions`, which no rule in this repository uses. Side chosen: ship it here with its tests, because the siblings copy `parsers.js` byte for byte and two of them need it; without it each of those siblings becomes a deviation.

## Decisions

- One release strategy everywhere, appkit's: every merge to `main` releases `X.Y.Z` from `changelog.d/` fragments; the highest level wins; a merge with no fragment releases a patch that lists the commit subjects; the release stamps the version files and `CHANGELOG.md`, deletes the fragments, tags `X.Y.Z`, moves the bare major tag and creates the GitHub Release; the token goes through a masked http `extraheader`, never `git remote set-url` — Etienne, campaign brainstorm, 2026-12-20: one strategy, copied code.
- Copy reference files byte for byte; only stamp, rules and the test helper lines that name the version file differ per repository; any other difference is named in Design decisions with its reason — so a copy stays diff-able against its reference.
- Same paths as the reference: `script/semver/`, `test/semver_*` for JavaScript — campaign brainstorm.
- A surface check in repositories that others consume, herdr mods and layouts included — campaign brainstorm; this mod is installed by others.
- This repository holds the JavaScript reference: port appkit's check, rule, rules, findings, parsers, surface_change, bin/surface, the changelog-check workflow and their tests once, in the style of the existing `script/semver` JavaScript; keep repository-specific facts in rules only — the three herdr siblings copy it next.
- A fix that a copy holds and the reference lacks becomes a "Decision needed:" for Etienne (port it back, or drop it); never a silent divergence — campaign brainstorm.
- Earlier decisions of the release-on-merge plan that do not conflict stay: tags `X.Y.Z`, the backfill, the release points, `workflow_dispatch`, fragments checked in `npm test`, canonical JSON stamping, the separate read-only check job — campaign brainstorm.
- Autonomous delivery, Codex no: a fresh Claude critic reads the plan — campaign brainstorm.
- Port every copy-only fix back to appkit in one appkit change first (branch `align-release-on-merge`, outside both ledgers); all Ruby copies then re-pin to its merge commit. Keep each fix in this plan as "taken from the appkit port-back", not as a deviation — Etienne, through the coordinator, 2026-12-20: one strategy, with the fixes in the reference. The fixes are the read-only `check` job, the `[skip ci]` body, four fragment refusals, three release guards and the workflow hardening lines.
- This change ports every appkit behaviour the JavaScript reference lacks: commit subjects, the moving major tag, the `extraheader` token with its test, a retry only on a fetch-first or non-fast-forward rejection of `main`, the refusal of nested and non-`.md` fragments, and `tag --merged HEAD` with first-parent history; plus the surface code. The JavaScript copies wait and re-pin to this change's merge commit — Etienne, through the coordinator, 2026-12-20: same strategy as appkit.
- Both references get a guard: appkit's `bin/release` and this repository's `bin/release.js` refuse unless `GITHUB_ACTIONS` is `true`, with a test each; the copies take it from the reference — Etienne, through the coordinator, 2026-12-20: a local run resets and cleans the checkout.
- The `GIT_DIR` (and related `GIT_*`) cleanup goes into appkit's `semver_test_helper.rb` and this repository's test fixture; the copies take it from the reference — Etienne, through the coordinator, 2026-12-20: an inherited `GIT_DIR` breaks a test run from a git hook.
- A dependency added, removed or upgraded a major still needs Etienne's approval — campaign brainstorm. This plan adds none.
- The port-back scope (which copy-only fixes and guards appkit takes, and which it drops) is decided once, in the appkit `align-release-on-merge` plan; this plan keeps its list under "Taken from the appkit port-back" and decides none of them — Etienne, through the coordinator, 2026-12-20: one place decides the reference.
- A repository's own rules test (`test/semver_rules.test.js` here, `test/semver/rules_test.rb` in Ruby) counts as part of rules under the copy rule: each repository writes its own — Etienne, through the coordinator, 2026-12-20.
- Keep the moving major tag. A dotfiles pull request first lets the tag fetch in `herdr_app_mod_pin` (`install/utils.sh`) overwrite moved tags, with the force flag on that fetch and a test. It merges before this change's pull request — Etienne, through the coordinator, 2026-12-20: without it, a clone that holds tag `0` stops the installer with "would clobber existing tag" at the next pin bump.
- Drop the version-lines-only and `HEAD^` equals `origin/main` release-commit check from the JavaScript reference too; appkit drops it as X1, so both references match — Etienne, through the coordinator, 2026-12-20. `#verifyCommit` keeps its existing stray-path check.

## Open questions

None.

## Design

### Domain terms

Existing terms, used as `GLOSSARY.md` defines them: fragment, level, release commit, release point, backfill point.

New terms, written to `GLOSSARY.md` when the plan is accepted:

- **Mod** — one directory `mods/<id>/` with a `mod.json`; `<id>` is what a user binds as `mod.open:<id>` and what a clone links into Herdr's home. Avoid: mod folder (**Folder** is a set of spaces).
- **Surface** — what people outside this repository depend on: its mods and the shared keys its mods write.
- **Surface rule** — a glob, a parser and a level for each kind of change (added, removed, changed). Its id is the name an override uses.
- **Fact** — one key and its detail that a parser reads from one file's text, such as `shared:space.colors`. A key that starts `unparsed:` is a fact the parser could not read.
- **Finding** — one fact that a surface rule saw added, removed or changed, with the level that change needs.
- **Floor** — the highest level among a diff's findings; `patch` when there are none.
- **Override** — a fragment's `overrides:` entry from a rule id to a non-blank reason; it waives that rule's findings.
- **Changelog check** — the pull request workflow that compares the level a pull request's own fragments declare with the floor of its diff.
- **Major tag** — the bare tag `N` that points at the newest release `N.y.z`.

The glossary's **Fragment** gains "optional `overrides:`".

### Diagrams

Before: the release side today. Nothing checks a pull request.

```mermaid
classDiagram
  class Repository {
    +isUnreleased() bool
    +latestVersion() Version
    +fragments() Fragment[]
    +publish() Version
    +reconcile() void
  }
  class Release {
    +plan(latest, fragments, date)$ Release
    +version Version
    +notes() string
    +consumed() string[]
  }
  class Fragment {
    +read(path)$ Fragment
    +level Level
    +sections
    +upgradingSteps
    +validate() void
  }
  Repository --> Shell : runs git and gh
  Repository --> Release : plans
  Repository --> Fragment : reads
  Repository --> Stamp : writes
  Release --> Version : bumps
  Fragment --> Level
```

After: the surface check, ported from appkit, beside the release side.

```mermaid
classDiagram
  class Check {
    +DIR$ string
    +between(base, head, root, runner)$ Check
    +verdict() Verdict
    +declared() Level
    +fragments() Fragment[]
    +fragmentProblems() string[]
  }
  class SurfaceChange {
    +between(base, head, rules, root, runner)$ SurfaceChange
    +findings() Findings
    +check(declared, overrides) Verdict
    +addedPaths(prefix) string[]
    +edited(prefix) Array
  }
  class Snapshot {
    +at(ref, root, runner)$ Snapshot
    +paths() string[]
    +read(path) string
    +git(args) string
  }
  class Verdict {
    +isPassed() bool
    +lines() string[]
  }
  class Findings {
    +floor() Level
    +unmet(declared, overrides) Finding[]
  }
  class Finding {
    +rule string
    +path string
    +level Level
    +reason string
  }
  class Rule {
    +id string
    +isMatch(path) bool
    +findings(path, before, after) Finding[]
  }
  class Rules {
    <<repository-specific>>
    +ALL$ Rule[]
  }
  class Parsers {
    <<pure>>
    +content(text)
    +sharedWrites(text)
    +layoutOptions(text)
  }
  Check --> SurfaceChange
  Check --> Fragment : parses added fragments
  Check --> Rules : known rule ids
  SurfaceChange --> Snapshot : fork point, head
  SurfaceChange --> Rule : applies
  SurfaceChange --> Verdict
  Verdict --> Findings
  Findings --> Finding
  Rules --> Rule
  Rule --> Parsers
  Snapshot --> Shell
  Repository --> Release : plan(subjects)
  Repository --> Version : majorTag()
```

Sequence of one Changelog check run: `bin/surface.js` → `Check.between` → `SurfaceChange.between` (one `merge-base`) → `Check#verdict` → `SurfaceChange#findings` (one `diff`, then two `show` per matching rule and changed path) → `Verdict#lines`, then `Check#fragmentProblems` (one `diff`, two `show` per edited fragment) → exit 0 or 1.

### Signatures

Not checked: herdr-space-finder is JavaScript and runs no type checker; JSDoc carries the types, as in the existing `script/semver/*.js`.

Each class maps to the appkit class of the same name. A Ruby `?` method takes an `is` prefix, a keyword list becomes one options object, `ArgumentError` becomes `Fragment.Invalid` and `Repository::CommandFailed` becomes `Shell.Failed`.

New, `script/semver/check.js`:

```js
/** The pull request check: the level the pull request's own fragments declare, against the floor its diff sets. */
export class Check {
  static DIR = "changelog.d";
  /** @param {{base: string, head: string, rules?: Rule[], root?: string, runner?: {call: function(string[]): string}}} refs @returns {Check} */
  static between({ base, head, rules = Rules.ALL, root, runner }) {}
  /** @returns {Verdict} */
  verdict() {}
  /** @returns {Level} the highest level among the added fragments, at least patch */
  declared() {}
  /** @returns {Fragment[]} the fragments the diff adds, read at head, validated against the ids of the check's rules; memoized.
   *  Each added path under changelog.d other than changelog.d/README.md goes through Fragment.refuseMisplaced, so a
   *  nested or non-.md file fails the check. fragmentProblems sees only top-level .md paths other than README.md
   *  (appkit's fragment_path?). */
  fragments() {}
  /** @returns {string[]} one line per pending fragment the diff deletes, lowers or makes invalid. The text before is only
   *  parsed (Fragment.parse), never validated, so a pending fragment that a newer rule refuses can still be fixed. The
   *  Invalid message already starts with the path, so it is used as it is. */
  fragmentProblems() {}
}
```

New, `script/semver/surface_change.js` (three classes in one file, as appkit):

```js
/** A read-only view of the repository at one ref. The only detection code that runs git. */
export class Snapshot {
  /** @param {string} ref @param {{root?: string, runner?: object}} [options] @returns {Snapshot} */
  static at(ref, { root, runner } = {}) {}
  /** @returns {string[]} */
  paths() {}
  /** @param {string} path @returns {string | null} null when the file is absent at this ref */
  read(path) {}
  /** @param {...string} args @returns {string} runs `git -c core.quotepath=false ...`; throws Shell.Failed */
  git(...args) {}
}

/** The outcome of a check: whether the declared level is enough, and one line per finding. */
export class Verdict {
  /** @param {Findings} findings @param {{declared: Level, overrides?: Object<string, string>}} options */
  constructor(findings, { declared, overrides = {} }) {}
  /** @returns {boolean} */
  isPassed() {}
  /** @returns {string[]} "FAIL <path>: <reason> needs at least <level>, declared <level> (<rule>)", "ok ...", or "overridden: <reason> (<rule>, <path>: <finding reason>)" */
  lines() {}
}

/** What a diff changes in the surface: the rules applied to two snapshots, the base taken at the fork point. */
export class SurfaceChange {
  /** @param {{base: string, head: string, rules?: Rule[], root?: string, runner?: object}} refs @returns {SurfaceChange} */
  static between({ base, head, rules = Rules.ALL, root, runner }) {}
  /** @returns {Findings} */
  findings() {}
  /** @param {Level} declared @param {{overrides?: Object<string, string>}} [options] @returns {Verdict} */
  check(declared, { overrides } = {}) {}
  /** @param {string} prefix @returns {string[]} files under prefix the diff adds */
  addedPaths(prefix) {}
  /** @param {string} prefix @returns {Array<[string, string, string | null]>} path, text at the fork point, text at head (null when deleted) */
  edited(prefix) {}
}
```

New, `script/semver/finding.js`:

```js
/** What one rule saw in one file. Frozen. */
export class Finding {
  /** @param {{rule: string, path: string, level: Level, reason: string}} fields */
  constructor({ rule, path, level, reason }) {}
}
```

New, `script/semver/findings.js`:

```js
/** The findings of one diff. Iterable. */
export class Findings {
  /** @param {Finding[]} list */
  constructor(list) {}
  /** @returns {Iterator<Finding>} */
  [Symbol.iterator]() {}
  /** @returns {Level} the highest finding level, patch when empty */
  floor() {}
  /** @param {{declared: Level, overrides?: Object<string, string>}} options @returns {Finding[]} findings above declared whose rule no override names */
  unmet({ declared, overrides = {} }) {}
}
```

New, `script/semver/rule.js`:

```js
/** One surface rule: a glob, a parser and a level per kind of change.
 *  A level is a Level, null (not detected) or a function (key, value) => Level | null. */
export class Rule {
  /** @param {{id: string, glob: string, parser: function(string): Object<string, string>, added: *, removed: *, changed: *}} spec */
  constructor({ id, glob, parser, added, removed, changed }) {}
  /** @returns {string} */
  get id() {}
  /** @param {string} path @returns {boolean} `*` and `?` stay inside one segment, `**` + `/` spans zero or more directories, `{a,b}` picks one;
   *  as with appkit's FNM_PATHNAME without FNM_DOTMATCH, no wildcard matches a segment that starts with a dot */
  isMatch(path) {}
  /** @param {{path: string, before: string | null, after: string | null}} change @returns {Finding[]} reason "<added|removed|changed> <key>"; a key holding "unparsed:" needs major */
  findings({ path, before, after }) {}
}
```

New, `script/semver/parsers.js`:

```js
/** Pure functions: file text in, an object of fact => detail out. No git, no IO. */
export const Parsers = Object.freeze({
  /** @param {string} text @returns {{content: string}} the sha256 of the text (appkit's template_files) */
  content(text) {},
  /** @param {string} text @returns {Object<string, string>} "shared:<key>" for each setShared("<key>", …) call, or setShared(NAME, …)
   *  with a top-level `const NAME = "<key>"`; any other first argument is "unparsed:setShared(<arg>)". Lines that start
   *  with // or * are comments and skipped. shared(…) reads are no fact. */
  sharedWrites(text) {},
  /** @param {string} text @returns {Object<string, string>} for each entry of a layout's top-level `options`: "option:<name>" => kind,
   *  "option:<name>=<choice value>" => "", "default:<name>" => default; text that is not JSON is {"unparsed:json": ""} */
  layoutOptions(text) {},
});
```

New, `script/semver/rules.js` (the only repository-specific file of the surface check):

```js
/** The surface of herdr-space-finder: its mods and the shared keys they write. */
export const Rules = Object.freeze({
  ALL: Object.freeze([
    new Rule({ id: "mods", glob: "mods/*/mod.json", parser: Parsers.content,
               added: Level.MINOR, removed: Level.MAJOR, changed: Level.PATCH }),
    new Rule({ id: "shared", glob: "mods/*/main.js", parser: Parsers.sharedWrites,
               added: Level.MINOR, removed: Level.MAJOR, changed: null }),
  ]),
});
```

New, `script/semver/bin/surface.js`: `node script/semver/bin/surface.js --base <ref> --head <ref>`. It reads both options with `node:util` `parseArgs`, prints `Declared level: <level>`, the verdict lines, one `FAIL <problem>` line per fragment problem, and `Declare a higher level in changelog.d/<slug>.md, or add \`overrides:\` with a reason.` when the verdict fails. Exit 0 when the verdict passes and no problem exists, else 1. A missing option, `Fragment.Invalid` or `Shell.Failed` prints `semver check failed: <message>` to stderr and exits 1.

New, `.github/workflows/changelog-check.yml`, which the siblings copy unchanged:

```yaml
name: Changelog check

# Fails a pull request whose diff touches the public surface with a lower level than the surface needs.
on:
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false

      - name: Set up Node
        uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: lts/*

      - name: Check the declared level
        env:
          BASE_SHA: ${{ github.event.pull_request.base.sha }}
          HEAD_SHA: ${{ github.event.pull_request.head.sha }}
        run: node script/semver/bin/surface.js --base "$BASE_SHA" --head "$HEAD_SHA"
```

It follows appkit's copy step for step, with `setup-node` in place of `setup-rv`. "Installs nothing" means no `npm` or `npx` command and no `cache:`, as the release job's test already defines it.

Changed, `script/semver/level.js`: `static PATCH`, `static MINOR`, `static MAJOR`, frozen instances, so rules read as appkit's.

Changed, `script/semver/fragment.js`:

```js
/** @param {string} text @param {{path?: string}} [options] @returns {Fragment} parsed only (appkit's Fragment.parse):
 *  front matter, level, overrides shape and sections, including the refusal of a `## ` heading line, as appkit's
 *  parse_sections; throws Invalid */
static parse(text, { path } = {}) {}
/** @param {string} text @param {{path?: string, knownRules?: string[]}} [options] @returns {Fragment} parse, then validate
 *  (appkit's Fragment.validate!) */
static validated(text, { path, knownRules } = {}) {}
/** @param {string} path @param {{knownRules?: string[]}} [options] @returns {Fragment} validated(readFileSync(path)) */
static read(path, { knownRules } = {}) {}
/** @param {string} path @param {string} dir @returns {void} throws Invalid unless path is a top-level `.md` file of dir:
 *  "<path> is nested: a fragment is a top-level file, <dir>/<slug>.md" or "<path> is not a fragment: a fragment is <dir>/<slug>.md" */
static refuseMisplaced(path, dir) {}
/** @returns {Object<string, string>} rule id => reason; {} when absent */
get overrides() {}
/** @param {{knownRules?: string[]}} [options] @returns {void} adds: unknown override rule, step reference */
validate({ knownRules } = {}) {}
```

The front matter parser accepts one nesting level: a key with an empty value, followed by lines indented by two or more spaces that each hold `key: value`. `overrides` must be such a mapping, and each reason must be non-blank after one pair of matching quotes is stripped. A bare `overrides:` with no indented line is `{}`, as appkit's YAML reads it. `level` must stay a plain value. Every `Invalid` message keeps starting with the fragment's path, as today.

Changed, `script/semver/release.js`: `static plan({ latest, fragments, date, subjects })`. With no fragment, `notes()` renders `### Changed` and one `- <subject>` line per subject, in the order given.

Changed, `script/semver/version.js`: `majorTag()` returns the major as a string, such as `"0"`.

Changed, `script/semver/repository.js`:

- `subjectsSince(point)` (public, `@param {string | null} point` a release point sha, `@returns {string[]}`) returns `git log --format=%s <point>..HEAD`, or every subject when `point` is null, newest first, as appkit's `subjects_since`. `publish()` finds the last release point once per attempt and passes it both to the "is anything unreleased" test and to `subjectsSince`, so the subjects cost one `git log` and no second `#releasePoints()`. `isUnreleased()` stays public and computes its own point.
- After the atomic push, the major tag moves without a check, as appkit's `publish`: `tag -f <N> <X.Y.Z>`, then `push --force origin refs/tags/<N>`. The move sits in `#released`, after `#isPushed` returned true and before `#createRelease`, outside every catch. So a refused major-tag push fails the run; it is never mistaken for a lost race, and the next run's reconcile repairs the tag.
- `#git` adds `-c core.quotepath=false`, as `Snapshot#git` does, so `ls-files` lists a non-ASCII fragment name unquoted and the release reads it.
- `#isPushed` returns false (a lost race, retried) only when the push error matches `/^\s*!\s+\[rejected\]\s+\S+ -> <branch> \((fetch first|non-fast-forward)\)$/m`, with `<branch>` escaped. Git pads the summary column, so the pattern allows any whitespace. Any other `Shell.Failed` is thrown on, so `#attempt` rolls back and the run stops on the first attempt.
- `#verifyCommit` keeps only its stray-path check, as today. It gains no version-lines check and no check that `HEAD^` equals `origin/main` (Decisions): appkit drops both, so the two references match.
- `latestVersion()`, `#backfillCommits()` and the reconcile's major tags list versions with `tag --merged HEAD --list <TAGS>`, as appkit's `merged_versions`. The backfill keeps its `--first-parent` log.
- A push refused by the server inside its own update window (`! [remote rejected] … -> main (cannot lock ref …)` or `(incorrect old value provided)`) stops the run, red. The racing merge started its own Release run, which the concurrency group queues, and that run releases what is pending.
- `#fragmentPaths()` lists every path under `changelog.d/` and calls `Fragment.refuseMisplaced` on each one except `changelog.d/README.md`.
- At the end of `reconcile()`, for each major among the `X.Y.Z` tags merged into HEAD (`tag --merged HEAD`), the major tag moves to the newest of them when origin's major tag points elsewhere, as appkit's `move_major_tag` (one `ls-remote`, one `rev-parse`, and `tag -f` plus `push --force` only when stale).
- `#refresh()` runs `fetch --force origin <branch> --tags`, then `reset --hard`, then `clean -fdq`, as appkit's `refresh`.
- `#fragmentPaths()` orders by the newest commit that added each path (`.at(0)` of `git log --diff-filter=A`), as appkit's `in_added_order`.
- `#published()` asks `gh release list --limit 1000`, as appkit.
- `#section()` returns the CHANGELOG section without its `## ` heading line, and `Release X.Y.Z` when nothing is under the heading, as appkit's `changelog_notes`. Publish and reconcile both read it, so the GitHub Release has one source.

Changed, `script/semver/semver.js`: also exports `Check`, `Finding`, `Findings`, `Parsers`, `Rule`, `Rules`, `Snapshot`, `SurfaceChange` and `Verdict`.

Changed, `script/semver/bin/release.js`: before it builds a `Repository`, it checks `process.env.GITHUB_ACTIONS === "true"`. Otherwise it writes "semver release runs only in GitHub Actions: it resets and cleans the checkout" to stderr and exits 1, so a local run never resets, cleans or pushes. GitHub Actions sets `GITHUB_ACTIONS=true` in every step, so `release.yml` needs no change for it.

Changed, `test/semver_fixture.js`: `cleanEnv()` deletes every inherited variable whose name starts with `GIT_`, not only the five it names today, then sets `GIT_CONFIG_NOSYSTEM` and `GIT_CONFIG_GLOBAL`. It also deletes `GITHUB_ACTIONS`, so a test sets it on purpose. This covers `GIT_DIR`, `GIT_INDEX_FILE` and `GIT_CONFIG_COUNT`, which a git hook or the release step exports.

### Complexity

- One Changelog check run: 1 `merge-base`, 1 `diff --name-only`, 2 `git show` per changed path per rule that matches it, 1 `diff --diff-filter=A` and 1 `show` per added fragment, 1 `diff --diff-filter=MD` and 2 `show` per edited or deleted fragment. A pull request that edits `main.js` and adds one fragment runs 7 git calls: 1 `merge-base`, 1 `diff` and 2 `show` for the findings, 1 `diff` and 1 `show` for the fragment, 1 `diff` for the fragment problems. Parsing is linear in the text.
- One release attempt: 1 `git log` more, for the subjects; the release point is reused, not computed again. Each reconcile: 1 `tag --merged`, then for each major 1 `ls-remote` and 1 `rev-parse`; a stale major tag adds 1 `tag -f` and 1 `push --force`. Each publish adds 2 calls, `tag -f` and `push --force`, for the major it released. This repository has one major, `0`.

### Invariants

- A finding above the declared level fails the check, unless an override names its rule. Enforced by `Findings#unmet` and `Verdict#isPassed`.
- An override names a known rule and gives a non-blank reason. Enforced by `Fragment.parse` (reason) and `Fragment#validate({ knownRules })` (rule id), which `Check#fragments` and `npm test` call with the ids of `Rules.ALL`.
- A fact whose key holds `unparsed:` needs major. Enforced by `Rule#findings`.
- A fragment is a top-level `changelog.d/*.md`, and nothing but `README.md` and fragments sits in `changelog.d/`. Enforced by `Fragment.refuseMisplaced`, called by `Check#fragments`, `Repository#fragmentPaths` and `test/semver_fragments.test.js`.
- Only a "fetch first" or "non-fast-forward" rejection of `main` is retried. Enforced by `Repository#isPushed`.
- `bin/release.js` runs only in GitHub Actions. Enforced by its `GITHUB_ACTIONS` guard before any git call.
- A pull request never deletes a pending fragment, lowers its level or makes it invalid. Enforced by `Check#fragmentProblems`.
- The check compares the head with the fork point, so changes `main` made after the fork never count. Enforced by `SurfaceChange.between`.
- The major tag points at the newest release of its major after each publish and each reconcile. Enforced by `Repository#publish` (after the atomic push) and `Repository#reconcile`.
- A sibling copies every surface file and test except `rules.js` and `test/semver_rules.test.js`. Enforced by the framework tests, which define their own rule and never name this repository's paths.
- The token never reaches `.git/config` and never prints. Enforced by the Release workflow step: `::add-mask::`, `GIT_CONFIG_*`, no `set-url`.
- The surface check imports only `node:` modules. Enforced by the existing rule that the release job installs nothing, now proved for every `script/semver` file.

### Alternatives

- A. Faithful port (chosen). Each appkit class maps to one JavaScript class and file with the same name: `Finding`, `Findings`, `Rule`, `Rules`, `Parsers`, `Snapshot`, `Verdict`, `SurfaceChange`, `Check`. A fix in appkit then ports by reading two files side by side, and the brainstorm names exactly these files.
- B. Copy-friendly and small. Fold `Finding`, `Verdict` and `Snapshot` into their neighbours, name parsers and levels by strings in a data-only `rules.js`, drop callable levels, one `diff --name-status` call. Rejected: it does not map onto appkit, so every later appkit fix is a hand translation, and its glob (`*` only) and lack of callable levels would force a change to `rule.js` in all four repositories as soon as a sibling needs `**` or a value-dependent level. Its good idea is kept: no mutable global registry (below).
- C. Node's `path.matchesGlob` and a YAML library. Rejected: `matchesGlob` is still experimental on some `lts/*` lines, and a YAML library is a dependency the release job would have to install.

## Design decisions

- No mutable registry. appkit's `rules.rb` fills `Rule::ALL` on load; here `rules.js` exports `Rules.ALL`, and `Check.between` and `SurfaceChange.between` take `rules = Rules.ALL`. Reason: an import order can never leave the list empty, `rules.js` stays the one file a sibling edits, and a test can pass its own rules.
- The known override ids come from the check's own `rules`, so a test with its own rules validates against them.
- The surface tests split in two. The framework tests (`semver_check`, `semver_surface_change`, `semver_surface_bin`, `semver_rule`, `semver_findings`, `semver_parsers`) use a rule defined in the test, `things` on `things/*.txt`, and are copied unchanged. `test/semver_rules.test.js` holds this repository's facts: the rules' unit tests and the end-to-end tests of the acceptance criteria against `Rules.ALL` and `bin/surface.js`. A sibling writes its own copy of that one file with its `rules.js`, as the copy rule allows (Decisions).
- The glob matcher is written in `Rule` (about 10 lines): `*` and `?` inside one segment, `**` followed by `/` across zero or more directories (so `layouts/**/*.json` matches `layouts/right.json`), `{a,b}`, and no wildcard matches a segment that starts with a dot. Reason: no dependency, and the same behaviour as appkit's `File::FNM_PATHNAME | File::FNM_EXTGLOB` without `FNM_DOTMATCH`.
- `Fragment.parse` only parses and `Fragment.validated` validates, with the same split of refusals as appkit's `parse` and `validate!`: the `## ` heading, an unknown section and text before the first section fail in `parse`; the Upgrading rules, the step reference and an unknown override rule fail in `validate`. So a pending fragment with a `## ` line fails the check, as in appkit; `main` holds no pending fragment today. Reason for the split: `Check#fragmentProblems` reads the text before with the plain parse, so a pending fragment that a newer rule refuses never crashes the check of the pull request that fixes it.
- Aligned with appkit in `Repository`: the major tag moves right after the atomic push with no check (2 calls); reconcile checks origin first; the fragment order uses the newest commit that added each path; `gh release list` asks for 1000; a section with nothing under its heading gives `Release X.Y.Z`.
- The Release workflow step is appkit's, line for line: `GH_TOKEN: ${{ github.token }}`, the base64 `x-access-token`, `::add-mask::`, `GIT_CONFIG_COUNT=1`, `http.https://github.com/.extraheader`, then `node script/semver/bin/release.js` in place of the Ruby call. Three assertions in `test/semver_release_workflow.test.js` name `secrets.GITHUB_TOKEN` and change to `github.token`: the count of one use, the two order checks (`npm test` and `npm run lint` come before the token), and `release.includes(…)` in the release job test.
- "`tag --merged HEAD` with first-parent history" (Decisions) means: the versions are the tags merged into HEAD, as appkit's plain `tag --merged`, so a tag reached through a merged branch's second parent counts; `--first-parent` applies only to the backfill log, which finds the commit on `main` that holds a version.
- The front matter parser gains one nesting level for `overrides:`, not a YAML parser. Reason: no dependency. The README documents the exact form.
- The `mods` rule uses `Parsers.content` on `mod.json`, so its reason reads `added content` or `removed content`. Adding a mod is minor, removing one is major (a user's link and `mod.open:<id>` binding break), and an edit of `mod.json` is a patch finding that shows as `ok`.
- The `shared` rule counts every key a mod writes: `space.colors` (main.js line 35, read by herdr-portrait-layout's folder bar) and `space-finder.git` (through `const CACHE`, line 145). Removing one is major, adding one minor. Keys a mod only reads, such as `space-folders`, are no fact.
- The subjects come from the last release point, not from a tag, because this repository's release points include backfill points. `git log` lists merge commits too, as appkit's does.
- `Release` stays pure: `Repository` passes the subjects in. appkit's `Release` asks the repository itself. Reason: the existing JavaScript keeps git out of `Release`, and its tests rely on that.
- The notes keep this CHANGELOG's style, a blank line after each `###` heading; appkit writes none. The CHANGELOG style is per repository (earlier decision).
- The GitHub Release body is the CHANGELOG section without its heading line, as appkit's. One source serves publish and reconcile, so `Release` gets no `body()`. appkit passes its rendered body on publish and the CHANGELOG section on reconcile; both hold the same text.
- Taken from the appkit port-back, not deviations. This plan keeps each of these where the JavaScript code already holds it (the release guards, `[skip ci]`, the `check` job and the workflow hardening are in place today) and builds the rest. The appkit `align-release-on-merge` plan decides which of them appkit takes and which it drops; every Ruby copy then re-pins to its merge commit. This plan decides none of them:
  - The read-only `check` job (`npm ci`, lint, tests) that the Release job needs, and `permissions` set per job.
  - The release commit body `[skip ci]`.
  - Four fragment refusals: a `major` fragment with no numbered `### Upgrading` steps, a fragment with no section, a section that appears twice, and an `### Upgrading` line that is neither a numbered step nor a continuation indented by at least two spaces. Every test that uses a `major` fragment gives it an `### Upgrading` step.
  - Three release guards: the stray-path check on the release commit (`#verifyCommit`), the rollback that deletes local tags that never reached origin, and git hooks off during the release (`core.hooksPath=/dev/null`).
  - The workflow hardening: actions pinned by 40-hex SHA in both workflows, `persist-credentials: false` in the check workflow, and `fetch-tags: true` in the release checkout.
  - The refusal of a non-`.md` file in `changelog.d/`. appkit ignores such a file.
  - The retry only on a "fetch first" or "non-fast-forward" rejection of `main`. appkit retries on any push error that holds "rejected".
  - The `GITHUB_ACTIONS` guard in `bin/release` (decided for both references).
  - The cleanup of every inherited `GIT_*` variable in the test helper (decided for both references).
- This plan does not wait for the appkit port-back. The reference commit `0cb84023c87ea232c4c08da721861751e8a55812` stays the source for everything else the plan aligns. If the appkit plan drops an item, a later change brings the JavaScript reference in line; this plan does not guess its outcome. The one exception is the version-lines and `HEAD^` check, which appkit drops as X1 and which this plan therefore never builds (Decisions).
- The bare major tag is pushed with `git push --force origin refs/tags/<N>`, as appkit does. The `main` ruleset (id 28605039) targets the branch only, with rules `deletion` and `non_fast_forward`, so a tag push is not refused.
- This change's own fragment is `level: minor`: the surface check and the subject list are new capabilities of the release flow, as release-on-merge was.

## Integration points

- GitHub Actions: `.github/workflows/release.yml` (changed step) and `.github/workflows/changelog-check.yml` (new, `pull_request`, `contents: read`).
- GitHub CLI: `gh release create` gets a body without the heading.
- git on origin: a new tag `0` that moves on each release.
- The three herdr siblings copy every new file except `rules.js` and `test/semver_rules.test.js`, and every changed file except `stamp.js`.
- herdr-portrait-layout reads the shared key `space.colors` that this mod writes, which is why that key is surface.

## Files that change

- `script/semver/check.js` — new: `Check`.
- `script/semver/finding.js` — new: `Finding`.
- `script/semver/findings.js` — new: `Findings`.
- `script/semver/rule.js` — new: `Rule` with the glob matcher.
- `script/semver/rules.js` — new: this repository's two rules.
- `script/semver/parsers.js` — new: `content`, `sharedWrites`, `layoutOptions`.
- `script/semver/surface_change.js` — new: `Snapshot`, `Verdict`, `SurfaceChange`.
- `script/semver/bin/surface.js` — new: the check's command line.
- `script/semver/level.js` — `Level.PATCH`, `Level.MINOR`, `Level.MAJOR`.
- `script/semver/fragment.js` — `parse` (parse only), `validated`, `refuseMisplaced`, `overrides`, nested front matter, the three appkit refusals.
- `script/semver/release.js` — subjects for a release with no fragment.
- `script/semver/version.js` — `majorTag()`.
- `script/semver/repository.js` — `subjectsSince(point)`, major tag moves, forced fetch and clean, nested and non-`.md` fragment refusal, newest-add order, list limit 1000, `core.quotepath=false` on every git call, release body without heading and its `Release X.Y.Z` fallback, retry only on a rejection of `main`, `tag --merged HEAD`.
- `script/semver/semver.js` — the new exports.
- `script/semver/bin/release.js` — the `GITHUB_ACTIONS` guard.
- `.github/workflows/changelog-check.yml` — new: runs `bin/surface.js` on each pull request.
- `.github/workflows/release.yml` — the token through a masked `extraheader`, no `set-url`.
- `test/semver_fixture.js` — `branch(name)` (a topic branch off `main`), `remove(path)` and `runner()` helpers; `cleanEnv()` drops every inherited `GIT_*` variable and `GITHUB_ACTIONS`.
- `test/semver_bin.test.js` — the existing test sets `GITHUB_ACTIONS=true`; a new test proves the refusal.
- `test/semver_check.test.js`, `test/semver_surface_change.test.js`, `test/semver_rule.test.js`, `test/semver_findings.test.js`, `test/semver_parsers.test.js`, `test/semver_surface_bin.test.js`, `test/semver_changelog_check_workflow.test.js` — new, sibling-neutral: their rule is `things` on `things/*.txt`, defined in the test.
- `test/semver_rules.test.js` — new, this repository's only surface test with its own paths: the unit tests of `rules.js` and the end-to-end tests of the acceptance criteria against `Rules.ALL`.
- `test/semver_fragment.test.js`, `test/semver_fragments.test.js`, `test/semver_release.test.js`, `test/semver_release_acceptance.test.js`, `test/semver_repository.test.js`, `test/semver_release_workflow.test.js`, `test/semver_version.test.js`, `test/semver_level.test.js` — extended. `semver_release_workflow.test.js` changes its three `secrets.GITHUB_TOKEN` assertions (the count, the two order checks, and `release.includes(…)`) to `github.token`. `semver_fragments.test.js` lists `changelog.d` with `git ls-files -z changelog.d`, not `readdirSync`. In `semver_repository.test.js`, "a merge without a fragment releases a patch" changes: it now expects the subject list. Every assertion that expects the heading in the GitHub Release notes changes. Each `major` fragment in a test gets an `### Upgrading` step.
- `changelog.d/README.md` — `overrides:`, the three refusals, the Changelog check, and "a merge with no fragment releases a patch that lists the commit subjects".
- `changelog.d/align-release-on-merge.md` — this change's fragment, `level: minor`.
- `AGENTS.md` — Domain: the term list gains mod, surface, surface rule, fact, finding, floor, override, Changelog check and major tag. Releases: the Changelog check, the major tag, the `extraheader`; the ruleset line says the `main` ruleset must not require a pull request or a check for the release push, or must list GitHub Actions as a bypass actor.
- `GLOSSARY.md` — the new terms, on acceptance.

## Order of work

0. Rebase this branch onto `origin/main` (`Release 0.8.0`, `9103c27`), which changed `AGENTS.md` and `GLOSSARY.md` after this branch's base `90c1ca3`. Run `npm test` on the rebased branch before any change.
1. Add `branch(name)` and `remove(path)` to `test/semver_fixture.js`. Then write `test/semver_rules.test.js` "removing a mod with a minor fragment fails and names the file and level" (fixture: `mods/space-finder/mod.json` on `main`, a topic branch that deletes it and adds a `minor` fragment, then `bin/surface.js --base main --head HEAD`). Run it; watch it fail because `bin/surface.js` does not exist.
2. `Level` constants and `Version#majorTag`, with their unit tests.
3. `Fragment`: `parse` (parse only), `validated`, nested front matter, `overrides`, `refuseMisplaced`, the `## ` and step-reference refusals; unit tests first.
4. `Parsers`, then `Rule` with the glob, then `Finding` and `Findings`; unit tests for each.
5. `Snapshot`, `Verdict` and `SurfaceChange`, with the `things` rule.
6. `Rules` and the unit tests in `test/semver_rules.test.js`.
7. `Check` and `bin/surface.js`. Run step 1's test until it passes; then the `semver_check` and `semver_surface_bin` tests, then the rest of `semver_rules`.
8. `.github/workflows/changelog-check.yml` and its test.
9. Write the acceptance test "a merge with no fragment releases a patch that lists the commit subjects"; watch it fail; add `subjects` to `Release` and `subjectsSince(point)` to `Repository`; update "a merge without a fragment releases a patch" in `semver_repository.test.js`, which expects the old empty section.
10. Write the acceptance test "a release moves the major tag to its commit"; watch it fail; add the major tag moves and the forced fetch and clean.
11. The GitHub Release body without heading and its `Release X.Y.Z` fallback; update the existing assertions that expect the heading.
12. Write "a fragment with a non-ASCII name is released and deleted"; watch it fail; add `core.quotepath=false` to `Repository#git`. Then write "a nested fragment stops the release", "a non-.md file in changelog.d stops the release" and "changelog.d holds only README.md and top-level fragments"; watch all three fail; route `#fragmentPaths` through `Fragment.refuseMisplaced` and switch `semver_fragments.test.js` to `git ls-files -z changelog.d`. Then the newest-add order and the list limit in `Repository`.
13. `.github/workflows/release.yml` with the masked `extraheader`; extend its test.
14. Write "a push refused for another reason stops the run on the first attempt" and "a push rejected as non-fast-forward retries on the new main"; watch the refusal test fail; narrow `#isPushed`.
15. Write "a tag on another branch never sets the next version"; watch it fail; switch to `tag --merged HEAD`.
16. Write "bin/release.js refuses outside GitHub Actions"; watch it fail; add the guard; set `GITHUB_ACTIONS=true` in the existing bin test. Then write "the fixture ignores every inherited GIT_ variable" and "the surface check ignores an inherited GIT_DIR"; watch them fail; widen `cleanEnv()` and add `runner()`.
17. `changelog.d/README.md`, `AGENTS.md`, the fragment.
18. `npm test`, `npm run lint`, `herdr-app check mods/space-finder`. Then run `node script/semver/bin/surface.js --base origin/main --head HEAD` on this branch: it must pass with the `minor` fragment.

## Risks

- A push the server refuses inside its own update window (`! [remote rejected] … (cannot lock ref …)` or `(incorrect old value provided)`) now stops the run red instead of retrying. The racing merge's own queued Release run releases what is pending, so nothing is lost; the red run is noise.
- A bug in the check blocks every pull request. The check is not a required status yet, so Etienne can merge past a false failure; an override with a reason also passes it.
- A regex parser misses a shared write, such as `setShared` called through an alias, and the check passes a breaking change. The author's declared level still applies; `unparsed:` catches every first argument that is no literal or known constant.
- The first release after this merge creates tag `0`. If a tag ruleset is added later that forbids updates, the release commit and its tag are already pushed when the major tag push fails; the run fails, because the move sits outside the lost-race catch, and the next run retries the move in reconcile.
- A clone that already holds tag `0` refuses a later `git fetch --tags` without `--force` ("would clobber existing tag"). Etienne's dotfiles installer (`herdr_app_mod_pin`) does exactly that, so it breaks at the next pin bump unless it changes first. A dotfiles pull request that forces that tag fetch merges before this change (Decisions); delivery checks that it has merged before this change's pull request is marked ready. Any other user who fetches tags by hand sees the same refusal; `git fetch --force --tags` clears it.
- The release notes format changes on GitHub (no heading). Old releases keep theirs.
- Rejected: a YAML or glob dependency, `path.matchesGlob`, and the copy-friendly design B (see Alternatives).

## Proof

- Removing a mod with a `minor` fragment fails with the named line → `test/semver_rules.test.js` "removing a mod with a minor fragment fails and names the file and level"
- The same with a `major` fragment passes → `test/semver_rules.test.js` "a major fragment passes a removed mod"
- Removing the `space.colors` write fails with `patch`, passes with an override, and prints the override line → `test/semver_rules.test.js` "a removed shared key fails with a patch fragment", "an override for the shared rule passes and its line shows the reason"
- Adding a mod with no fragment fails → `test/semver_rules.test.js` "adding a mod without a fragment fails"
- Editing `main.js` code that keeps every shared write passes with no fragment → `test/semver_rules.test.js` "an edit that keeps every shared write passes without a fragment"
- Deleting or lowering a pending fragment fails and names it → `test/semver_check.test.js` "deleting a pending fragment is a problem", "lowering a pending fragment is a problem"
- An override for an unknown rule fails the check and `npm test` → `test/semver_check.test.js` "an override for an unknown rule fails"; `test/semver_fragments.test.js` "a fragment with an override for an unknown rule fails against the ids of Rules.ALL" (a fragment text with `overrides:` and `routes: x`), and "every fragment in changelog.d parses with the ids of Rules.ALL", which is how `npm test` reads the real fragments
- A merge with no fragment lists the commit subjects → `test/semver_release_acceptance.test.js` "a merge with no fragment releases a patch that lists the commit subjects"
- The GitHub Release body has no heading line, and an empty section gives `Release X.Y.Z` → `test/semver_release_acceptance.test.js` "two fragments release one major version" (assertion updated); `test/semver_repository.test.js` "a section with nothing under its heading gives the notes Release X.Y.Z"
- The major tag follows the release → `test/semver_release_acceptance.test.js` "a release moves the major tag to its commit"; "a rejected major tag push fails the run and the next run repairs it" and "a stale checkout never moves the major tag backwards", ported from appkit's `remote_test.rb` (the fixture runner's `before` hook refuses the `refs/tags/<N>` push)
- A non-ASCII fragment name releases like any other → `test/semver_repository.test.js` "a fragment with a non-ASCII name is released and deleted"
- Reconcile moves a stale major tag → `test/semver_repository.test.js` "reconcile moves a stale major tag to the newest release of its major"
- The token goes only through a masked `extraheader` → `test/semver_release_workflow.test.js` "the token reaches git only through a masked extraheader"
- Nested, `## ` and step-reference fragments are refused, and a nested one fails `npm test` → `test/semver_fragment.test.js` "refuses a ## heading inside a section", "an Upgrading step may not refer to another step by number"; `test/semver_check.test.js` "a nested fragment path is refused"; `test/semver_repository.test.js` "a nested fragment stops the release"; `test/semver_fragments.test.js` "no fragment sits below the top level of changelog.d"
- A non-`.md` file in `changelog.d/` is refused by the release, the check and `npm test` → `test/semver_repository.test.js` "a non-.md file in changelog.d stops the release"; `test/semver_check.test.js` "a non-.md file in changelog.d fails the check"; `test/semver_fragments.test.js` "changelog.d holds only README.md and top-level fragments"
- Only a "fetch first" or "non-fast-forward" rejection of `main` is retried → `test/semver_repository.test.js` "a push rejected by a race retries on the new main" (existing, fetch first), "a push rejected as non-fast-forward retries on the new main" (its `before` hook calls `advanceOrigin()`, then `git fetch origin` in the fixture root), "a push refused for another reason stops the run on the first attempt" (exactly one `--atomic` push runs, as appkit's `remote_test.rb`)
- A tag on another branch never sets the next version → `test/semver_repository.test.js` "a tag on another branch never sets the next version" (an unmerged branch's tag is ignored; a tag reached through a merged branch counts)
- `bin/release.js` refuses outside GitHub Actions → `test/semver_bin.test.js` "bin/release.js refuses outside GitHub Actions": an untracked file in the fixture root survives, a `git` shim and a `gh` shim first on `PATH` write no marker file, and the error holds "semver release runs only in GitHub Actions"
- The semver tests survive an inherited `GIT_DIR`, `GIT_INDEX_FILE` or `GIT_CONFIG_COUNT` → `test/semver_repository.test.js` "the fixture ignores an inherited GIT_DIR" (existing), "the fixture ignores every inherited GIT_ variable"; `test/semver_check.test.js` "the surface check ignores an inherited GIT_DIR"
- Invariant: changes on `main` after the fork never count, enforced by `SurfaceChange.between` → `test/semver_surface_change.test.js` "ignores changes main made after the fork"
- Invariant: the semver code imports only `node:` modules and its own files, enforced by the release job installing nothing → `test/semver_release_workflow.test.js` "the semver code needs node: modules only", next to "the job that holds the token runs no dependency code"
- Invariant: the framework tests never name this repository's paths → check: `grep -l 'mods/space-finder' test/semver_*.test.js` lists only `test/semver_rules.test.js`
- Query count: none; no database. Git call count: a pull request that edits one ruled file and adds one fragment runs 7 git calls; a release attempt with no fragment adds 1 `git log` → `test/semver_check.test.js` "an edit of one ruled file with one fragment runs seven git calls"; `test/semver_repository.test.js` "the subjects cost one git log"

Per changed file, the unit tests expected, named as behaviour:

- `script/semver/check.js`: `Check#declared is the highest added fragment level, at least patch`, `a pending fragment on the base does not authorize a patch pull request`, `raising a pending fragment is no problem`, `adding Upgrading to a pending minor fragment is a problem`, `editing a pending fragment that is invalid on the base into a valid one is no problem`, `an invalid edit names the path once`, `editing changelog.d/README.md is no problem`, `a non-ASCII fragment name is checked like any other`.
- `script/semver/surface_change.js`: `added paths list the files the branch adds under a prefix`, `a rename is a remove plus an add`, `the verdict fails and names the file and level`, `an overridden rule line shows the reason`, `Snapshot reads paths, and null for an absent file`.
- `script/semver/findings.js`: `an empty floor is patch`, `the floor is the highest level`, `unmet lists findings above the declared level`, `an override silences its rule`.
- `script/semver/finding.js`: `a Finding is frozen`.
- `script/semver/rule.js`: `findings for added, removed and changed facts`, `a null level is not detected`, `a function level sees the fact value`, `an unparsed key needs major`, `isMatch follows * inside one segment`, `isMatch follows ** across directories and {a,b}`, `** matches zero directories` (`a/**/*.txt` matches `a/x.txt`), `no wildcard matches a leading dot` (`a/**/*.txt` does not match `a/.h/x.txt`).
- `script/semver/rules.js` (in `test/semver_rules.test.js`): `every rule id is unique`, `mods/space-finder/mod.json matches the mods rule`, `mods/space-finder/main.js matches the shared rule`, `the shared rule sees space.colors and space-finder.git in main.js`.
- `script/semver/parsers.js`: `content changes with the text`, `sharedWrites reads literal keys`, `sharedWrites resolves a top-level string constant`, `sharedWrites marks any other argument unparsed`, `sharedWrites skips reads and comments`, `layoutOptions reads options, choices and defaults`, `layoutOptions marks text that is not JSON unparsed`.
- `script/semver/fragment.js`: `reads overrides`, `a bare overrides: is empty`, `refuses a blank override reason`, `refuses an override that is not a mapping`, `refuses an override for an unknown rule`, `parse does not validate`, `refuses a nested fragment path`, plus the two refusals named in the criteria.
- `script/semver/release.js`: `with no fragment the notes list the subjects under Changed`.
- `script/semver/version.js`: `majorTag is the major`.
- `script/semver/level.js`: `PATCH, MINOR and MAJOR rank in order`.
- `script/semver/repository.js`: `subjectsSince lists every subject after the release point`, `fetch accepts a moved tag`, `fragments are ordered by their newest add`, `latestVersion ignores a tag not merged into HEAD`.
- `script/semver/bin/release.js` (in `test/semver_bin.test.js`): `bin/release.js prints nothing to release on a released checkout` (existing, now with `GITHUB_ACTIONS=true`), `bin/release.js refuses outside GitHub Actions`.
- `script/semver/bin/surface.js` (in `test/semver_surface_bin.test.js`, with a repository that has no ruled file): `a branch with no surface change passes and prints the declared level`, `a missing --head fails with a message`.
- `.github/workflows/changelog-check.yml`: `runs on pull_request with read-only contents`, `checks out the full history without credentials`, `passes the shas through env, not inline`, `every action is pinned`, `installs nothing`.

Test setup: the existing `Fixture` (a work repository with a bare origin and a fake `gh` that already records the notes it gets), extended with `branch(name)`, `remove(path)` and `runner()` (a `Shell` on the fixture root with `fixture.env`). Framework tests commit `things/*.txt` on `main`, branch off, change files, and call `Check.between({ base: "main", head: "HEAD", rules: [things], root, runner: fixture.runner() })`. `test/semver_rules.test.js` commits `mods/space-finder/mod.json` and a `main.js` with `setShared` calls, and runs `Check.between` with the default `Rules.ALL` and `runner: fixture.runner()`, or spawns `bin/surface.js` with `env: fixture.env`. No semver test spawns git with the inherited `process.env`. Every `major` fragment in a test has an `### Upgrading` step. Parser, rule and finding tests use plain strings.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (Claude, claude -p --model opus --permission-mode plan)

- `Fragment.parse` validated too, so `Check#fragmentProblems` would crash on a pending fragment that a newer rule refuses → fixed (`parse` only parses and `validated` validates, as appkit; `fragmentProblems` parses the text before without validating; new test "editing a pending fragment that is invalid on the base into a valid one is no problem")
- The surface tests named this repository's rules and paths, so each sibling would rewrite them → fixed (`Check.between` takes `rules`; framework tests use a `things` rule defined in the test; `test/semver_rules.test.js` holds this repository's facts and the end-to-end criteria; a Decision needed asks Etienne to confirm that file counts as "rules")
- The JavaScript refusal of a `major` fragment without `### Upgrading` steps was neither aligned nor named → fixed (added to the Decision needed on fragment refusals; tests give each `major` fragment an Upgrading step)
- The release criteria used `0.7.0` and tag `0`, which the fixture cannot produce, and the branch sits before `Release 0.8.0` → fixed (criteria use the fixture's `1.0.0`, `1.0.1` and tag `1`; the real next release `0.9.0` is named; step 0 rebases onto `origin/main`)
- The subjects would cost more than one `git log`, because the release point would be computed again → fixed (`subjectsSince` takes the release point that `publish` already found; a call-count test proves one `git log`)
- `Release#body` was dead code, because the GitHub Release body comes from the CHANGELOG section → fixed (`Release#body` dropped; `#section` strips the heading for publish and reconcile alike)
- Smaller appkit differences were neither aligned nor named: the major tag check on publish, the empty-notes fallback, the added order, the list limit, the token expression, and dot segments in the glob → fixed (all aligned with appkit and listed in Design decisions; the glob skips dot segments with a test)
- Three Proof lines could not prove their claim, and one existing test that must change was unnamed → fixed (a unit test feeds an unknown override to the `npm test` check; the `## ` test puts the line inside a section; step 9 names the update of "a merge without a fragment releases a patch")
- Step 1 would fail for the wrong reason, because the fixture helpers came in step 5 → fixed (step 1 adds `branch` and `remove` first)
- A nested fragment would pass CI and first stop the release after the merge → fixed (`semver_fragments.test.js` asserts no fragment below the top level of `changelog.d`)
- Small errors: the `Repository` line count, the fake `gh` claim, the count of check job tests, the missing "Decision needed:" labels, a doubled path in `Invalid` messages, and a bare `overrides:` → fixed (253 lines; the fixture claim corrected; three tests; every open item labelled; `Check` uses the message as it is; a bare `overrides:` is `{}` with a test)

### Round 2 (Claude, claude -p --model opus --permission-mode plan)

- The moving tag `0` breaks Etienne's dotfiles installer, whose `herdr_app_mod_pin` fetches tags without `--force` under `set -euo pipefail` → fixed (named under Affected users and Risks; a Decision needed asks for a dotfiles change to `git fetch --quiet --force --tags origin` before this change merges)
- The release ignores a non-ASCII fragment name, because `git ls-files` quotes it while the check reads it unquoted → fixed (`Repository#git` adds `-c core.quotepath=false`; new test "a fragment with a non-ASCII name is released and deleted"; step 12)
- The place of the major tag move was unstated, and a move inside the lost-race catch would turn a refused tag push into a silent success → fixed (the move sits in `#released`, after `#isPushed` returns true, before `#createRelease`, outside every catch; appkit's two `remote_test.rb` tests are ported)
- `release.yml` keeps pins, `fetch-tags` and per-job permissions that differ from appkit, named nowhere → fixed (the workflow Decision needed now covers both workflows and names both pin tests)
- The `Check` signatures left out appkit's `fragment_path?` filter, so editing `changelog.d/README.md` would fail this change's own check → fixed (the filter is stated in the `Check` signatures; new test "editing changelog.d/README.md is no problem")
- The steps of `changelog-check.yml` were unspecified though the siblings copy it → fixed (the full workflow is in the Design; "installs nothing" is defined as in the release job's test)
- The plan claimed appkit's `parse` and `validate!` split but put the `## ` refusal in `validate` → fixed (the `## ` refusal moves into `parse`, as appkit's `parse_sections`; the split is listed in Design decisions)
- The glob description left out that `**/` matches zero directories → fixed (documented as zero or more directories, with tests for `a/x.txt` and for a dot segment)
- `AGENTS.md` lists the glossary terms in its Domain section, but the plan edited only Releases → fixed (Files that change adds the nine terms to the Domain list)
- The `node:` modules invariant test sat in the `Parsers` test file → fixed (moved to `test/semver_release_workflow.test.js`, next to the release job's own guarantee)

### Round 3 (Claude Opus, fresh session)

- The `GIT_*` cleanup missed the surface tests, which called `Check.between` without a runner and spawned git with the inherited environment → fixed (Test setup gives every framework and rules test `runner: fixture.runner` and spawns `bin/surface.js` with `fixture.env`; the criterion now names the semver tests; a new test "the surface check ignores an inherited GIT_DIR")
- The `GITHUB_ACTIONS` guard test could not show that no git call ran, because a released checkout keeps `HEAD` and origin unchanged anyway → fixed (the test checks that an untracked file survives, that `git` and `gh` shims on `PATH` leave no marker, and the error text)
- The retry criterion quoted a single-spaced line git never prints, the non-fast-forward path had no test, and a server-side rejection now stops the run unnamed → fixed (a whitespace-tolerant pattern in the design and criterion; a non-fast-forward test with exactly one `--atomic` push counted in the refusal test; a Risk line and a design line for the server-side rejection)
- The version-lines check accepted any version line, such as a dependency's in `package-lock.json`, and left the diff format open → fixed (removed lines hold the old version, added lines `release.version`; exactly one pair per key `Stamp` sets; diff headers skipped; `--no-color --no-ext-diff`; paths from `Stamp`; a dependency-version test)
  - Superseded in round 4: Etienne dropped the version-lines check from the JavaScript reference (Decisions), so this fix and its tests are withdrawn.
- The criterion about an edited fragment had no test → fixed (Proof and step 14 add "a release commit that edits a fragment instead of deleting it is never pushed")
  - Superseded in round 4: Etienne dropped the version-lines check from the JavaScript reference (Decisions), so this criterion, its fix and its test are withdrawn.
- Step 15 could not watch the non-`.md` test fail, since `refuseMisplaced` already ran from step 12, and step 16 widened `cleanEnv` before its test → fixed (step 12 writes the nested and non-`.md` tests together before routing `#fragmentPaths`; step 15 keeps only `tag --merged HEAD`; step 16 writes the fixture tests first)
- The `npm test` guard read the working tree with `readdirSync`, so `.DS_Store` or a swap file would fail it, and a nested file got the wrong message → fixed (`semver_fragments.test.js` lists `git ls-files -z changelog.d`, the set the release reads)
- "`tag --merged HEAD` with first-parent history" was never defined for tags → fixed (Design decisions: versions are the tags merged into HEAD as in appkit, a merged branch's tag counts, `--first-parent` applies only to the backfill log; the test covers both cases)
- Two more workflow-test assertions name `secrets.GITHUB_TOKEN` and would break → fixed (the design and Files that change name all three: the count, the two order checks, and `release.includes`)

### Round 4 (Claude Opus, fresh session)

- Round 3 findings 4 and 5 still read as fixed although Etienne's decision dropped the check they fixed → fixed (each gained an indented note that the decision withdrew the fix and its tests)
- The design decision that this plan does not guess the appkit plan's outcome contradicted the new decision that acts on appkit's drop X1 → fixed (that line now names the version-lines and `HEAD^` check as the one exception)
- "This plan builds each of these in JavaScript" was false for items that already exist, such as the release guards, `[skip ci]`, the `check` job and the workflow hardening → fixed (the line says the plan keeps what the JavaScript code already holds and builds the rest)
- A blank line split the Decisions list in two → fixed (the blank line is gone)
