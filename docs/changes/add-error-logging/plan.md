# Add error logging

Status: accepted
Delivery: manual

## Intent

Etienne sees errors when the space finder opens and has no record of them. Log them to a file so they can be found and fixed.

## Decisions

- Log file: `<appHome()>/space-finder.log`. No herdr-app log folder exists to reuse.
- Errors are logged, then rethrown, so herdr-app still shows them.
- The machine-list `catch` logs a warning and keeps its behaviour. The git-call `catch` stays silent: an unreachable machine is normal and would add a line per place at every open.
- No log writes while `checking()` is true.
- The file keeps the last 200 lines. A failed log write never throws.

## Design

- `main.js` gets exported `logEntry`, `trimLog` and `log`. `log` queues writes one at a time, so the read-then-write snapshot never goes stale. It skips a repeat of the previous message, so a failing `render()` does not flood the file.
- `guard(name, fn)` wraps `init`, `render`, `onKey`, `go` and `refresh`. It logs a sync throw or an async rejection, then rethrows.

## Proof

- Acceptance: a throwing `render()` writes an entry to the log file and still throws.
- Unit: `logEntry` format, `trimLog` keeps the last N lines, `log` skips while checking, swallows a failed write, skips a repeat.
- Unit: the machine-list catch logs a warning. An unreachable machine adds nothing.
