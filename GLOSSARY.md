# Glossary

- **Chip** — one filter in the finder's header with its count, for example `b blocked 2`.
- **Earlier fold** — the "earlier" row that folds quiet trees, whose spaces have no agent status.
- **Filter** — the status one key sets: `all`, `blocked`, `done`, `working` or `idle`, matched against a tab's status. Avoid: search, query.
- **Filter mode** — the key mode the finder opens in, in which a plain letter sets the filter.
- **Git answer** — `{ repo, linked }` for a place, or `null` when git says the place is no repository.
- **Main checkout** — a space whose git common dir is `<toplevel>/.git`.
- **Place** — a space's machine plus its working folder (its first pane's folder, else the space's folder); the key of a git answer.
- **Query** — the fuzzy text typed in search mode, which stays applied after Esc. Avoid: filter.
- **Search mode** — the key mode in which keys type into the query input.
- **Tree** — one main checkout and the worktree spaces of the same repository on the same machine, ranked as one unit.
- **Worktree space** — a space whose git common dir differs from `<toplevel>/.git`.
