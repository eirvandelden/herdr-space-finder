# Delivery account: search-across-filters

## Behaviour delivered

- With a query set and a filter other than `all`, the finder shows every tab that matches the query. The filter group (matches under the filter) comes first. A divider row `in other filters: N` follows, then the other-filter group (matches outside the filter).
- Each group builds its own trees. A space with matches in both groups shows its head in both, and worktree nesting works inside each group.
- When the filter group is empty, the divider is the first row and the cursor lands on the first tab below it. When nothing matches, "No tabs match" shows and there is no divider.
- The divider is not pickable and not clickable: Up, Down and Enter skip it.
- Without a query nothing changes. Chip counts and the earlier fold are unchanged, and `/` is still the only way into search.
- `rows()` is now a short pipeline: `matches()`, `groupOf()`, `nest()`, `order()` (refactor commit `ae079b8`, feature commit `78574ed`).
- Docs: README, RECIPE.md, GLOSSARY.md (`Divider`, `Filter group`, `Other-filter group`, `Tree` within a group), AGENTS.md term list. Release: CHANGELOG 0.3.0 and `package.json` 0.3.0.

## Evidence

- `npm test`: 55 pass, 0 fail (delivery-evidence `npm-test`, fresh at `b2d3d43`).
- `npm run lint`: clean (delivery-evidence `eslint`).
- `herdr-app check mods/space-finder`: the mod loads (delivery-evidence `herdr-app-check`).
- No database and no browser checks apply. Brakeman and Bundler Audit do not apply (no Ruby).

## Review outcome

- Round 1 (Claude reviewer, `586b08a`): no Important findings, 4 nits, all fixed in `330c3d1` (tests) and `b2d3d43` (comment wrapping).
- Round 2 (Claude reviewer): no findings. Codex was not used (`Codex: no`).
- Plan critique (fresh Claude): 13 findings, all fixed before acceptance.

## Limitations

- The hand check in herdr-app was not done: divider height and look, Up and Down skipping the divider, Esc in search not closing the finder, and `/` on Dvorak. Etienne chose to ship with this limitation and checks these on the PR branch before `/finish`.
- The signed tag `0.3.0` and the GitHub Release are Etienne's after the merge.
