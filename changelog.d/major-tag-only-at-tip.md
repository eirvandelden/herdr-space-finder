---
level: patch
---

### Fixed

- The release no longer fails when a major tag would move to a commit that is not the tip of `main`. It skips that move, prints one line, and the next release of that major sets the tag.
