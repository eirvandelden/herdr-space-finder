---
level: patch
---

### Fixed

- Matching spaces to folders does less work on each render: every folder rule is built once, and a space's place is read once. This targets the "interrupted" error when the finder opens with many spaces and folder rules.
