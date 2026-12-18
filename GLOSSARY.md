# Glossary

- **Chip** — one filter in the finder's header with its count, for example `b blocked 2`.
- **Divider** — the row `in other filters: N` above the other-filter group; N counts its tabs, and the cursor cannot rest on it.
- **Earlier fold** — the "earlier" row that folds quiet trees, whose spaces have no agent status.
- **Filter** — the status one key sets: `all`, `blocked`, `done`, `working` or `idle`, matched against a tab's status. Avoid: search, query.
- **Filter group** — the tabs that match the query and the filter; they show first.
- **Filter mode** — the key mode the finder opens in, in which a plain letter sets the filter.
- **Folder** — a named set of spaces on one machine, kept by the space-folders mod; not a space's working folder, which is a path. Avoid: group.
- **Folder header** — the row that names a folder above its trees, with `· <machine>` for a folder on another machine; the cursor cannot rest on it.
- **Git answer** — `{ repo, linked }` for a place, or `null` when git says the place is no repository.
- **Main checkout** — a space whose git common dir is `<toplevel>/.git`.
- **Other-filter group** — the tabs that match the query but not the filter, shown below the divider only when a query is set and the filter is not `all`.
- **Place** — a space's machine plus its working folder (its first pane's folder, else the space's folder); the key of a git answer.
- **Query** — the fuzzy text typed in search mode, which stays applied after Esc. Avoid: filter.
- **Search mode** — the key mode in which keys type into the query input.
- **Tab label** — the text the tab bar shows for a tab: its given name, else its lead pane's program name, else `Terminal`; an agent's telling live title replaces it when the tab is unnamed or named after its program. Avoid: tab name (that is `TabInfo.name`), title.
- **Terminal id** — a terminal's herdr address, bare on this computer (`t117`) and with a machine prefix on another (`vps/t51`). Avoid: terminal name, pane id.
- **Tree** — one main checkout and the worktree spaces of the same repository on the same machine, ranked as one unit within a group.
- **Worktree space** — a space whose git common dir differs from `<toplevel>/.git`.
