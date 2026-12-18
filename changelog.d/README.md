# Changelog fragments

A pull request adds one file here, `changelog.d/<branch-slug>.md`, and never edits `CHANGELOG.md` or the version. The Release workflow reads every fragment on `main`, stamps the next version and deletes the fragments it used.

```markdown
---
level: minor
---

### Added

- What a user gets.
```

The front matter holds `key: value` lines only (no comments, lists or nesting), and `level` is required. `level` is `patch`, `minor` or `major`. A `major` fragment needs a numbered `### Upgrading` section; a lower level must not have one. A step may continue on lines indented by at least two spaces, such as a fenced snippet; blank lines inside the section are dropped, and any other line there is refused. Sections are `### Added`, `### Changed`, `### Fixed` and `### Upgrading`.

A merge with no fragment releases a patch with no notes. `npm test` parses every fragment, so a bad one fails "Lint and test".
