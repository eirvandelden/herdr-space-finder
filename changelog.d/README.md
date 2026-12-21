# Changelog fragments

A pull request adds one file here, `changelog.d/<branch-slug>.md`, and never edits `CHANGELOG.md` or the version. The Release workflow reads every fragment on `main`, stamps the next version and deletes the fragments it used.

```markdown
---
level: minor
---

### Added

- What a user gets.
```

The front matter holds `key: value` lines (no comments or lists), and `level` is required. One nesting level is allowed, for `overrides:`: a bare `overrides:` line, then lines indented by two or more spaces that each hold `rule-id: reason`. `level` is `patch`, `minor` or `major`. A `major` fragment needs a numbered `### Upgrading` section; a lower level must not have one. A step may continue on lines indented by at least two spaces, such as a fenced snippet; blank lines inside the section are dropped, and any other line there is refused. Sections are `### Added`, `### Changed`, `### Fixed` and `### Upgrading`.

```markdown
---
level: patch
overrides:
  shared: space.colors had no reader
---
```

An override waives one surface rule of the Changelog check, with a written reason. The rule id must exist in `script/semver/rules.js` (`mods`, `shared`), and the reason must not be blank.

The release refuses a fragment that is nested (`changelog.d/sub/x.md`), a file here that is not `README.md` and not `<slug>.md`, a `## ` heading inside a section, and an `### Upgrading` step that refers to another step by number (the release numbers the steps again).

The Changelog check runs on each pull request. It fails when the diff adds or removes a mod, or removes a shared key a mod writes, with a lower level than that change needs, and when it deletes or lowers a fragment already pending on `main`.

A merge with no fragment releases a patch that lists the commit subjects since the last release under `### Changed`. `npm test` parses every fragment, so a bad one fails "Lint and test".
