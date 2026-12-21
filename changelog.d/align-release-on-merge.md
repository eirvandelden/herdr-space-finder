---
level: minor
---

### Added

- A Changelog check on each pull request. It fails when the diff adds or removes a mod, or removes a shared key a mod writes, with a lower level than that change needs. A fragment can waive a rule with `overrides:` and a reason.
- A release with no fragment lists the commit subjects since the last release.
- A bare major tag (`0`) that follows the newest release of its major. Fetch tags with `--force` once origin moves it.

### Changed

- The Release workflow passes the token through a masked `extraheader` and no longer writes it into the remote URL.
- The release refuses a nested fragment, a non-`.md` file in `changelog.d/`, a `## ` heading in a fragment and an Upgrading step that refers to another step by number.
- The GitHub Release notes hold the changelog section without its `## X.Y.Z - date` heading line.
