# Delivery account: major-tag-only-at-tip

## Behaviour delivered

A release creates or moves a major tag only when the release commit is the tip of `origin/main` at that moment. Otherwise it skips the move, prints one line on standard error (`major tag N not moved: release X.Y.Z (sha7) is not the tip of main (sha7); the next N.x release sets it`) and still cuts the release. Standard output keeps `released X.Y.Z`.

## Evidence

- Tests `npm-test`: 394 pass, 0 fail.
- Lint `eslint`: clean.
- Audit `npm-audit`: 0 vulnerabilities.
- Check `skip-line-behaviour`: repository, acceptance and bin tests against a real bare origin that refuses a major tag push at an older commit; release cut, tag skipped, skip line on standard error.

## Review outcome

Round 1 (Claude, opus): three nits, all fixed. Round 2: no findings.

## Limitations

- The refusal of a `github.token` tag push is simulated; no live Release run.
- Version tags pushed by `#repair` at older release points are out of scope.
- `herdr-app check` was not run: no mod changed.
