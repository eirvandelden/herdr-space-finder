---
level: minor
---

### Added

- Every merge to `main` releases a version: a `Release X.Y.Z` commit that stamps `package.json`, `package-lock.json` and `CHANGELOG.md`, a tag `X.Y.Z`, and a GitHub Release that holds its section. A branch adds a changelog fragment instead of a version bump.
