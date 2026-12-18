# Review: finder-tab-labels

## Round 1 — 2026-12-17T15:37Z — fa4b01e

Checked: `npm test` 104/104 green, `npm run lint` clean, `herdr-app check mods/space-finder` passed. The seven regression tests fail against `origin/main`'s `main.js` (with the pre-fix helpers of 1e93567); the guard test `a tab someone named keeps its name under a live title` passes before and after. `clean` and `tabLabel` diff against `~/.config/herdr-app/mods/tabs/main.js` lines 14-28 with only `export`, the function name and the comments changed. Every Proof test exists. No Important finding.

- [ ] Nit: The `"ctx"` Row typedef does not gain `label: string`, although the plan's Files that change and Signatures say both the `Match` and the `"ctx"` Row typedefs gain it; `render()` reads `r.label` from a row whose type does not declare it. — `mods/space-finder/main.js:69` → fixed (Show the tab bar's label in finder rows)
- [ ] Nit: RECIPE's tab row still says the id label "does not shrink, so the tab name truncates first"; the text that truncates is now the tab label, and the glossary lists "tab name" under Avoid for it (the matching JSDoc in `idLabel()` was updated). — `RECIPE.md:20` → fixed (Describe the tab label in the recipe)
- [ ] Nit: `tabNames()` now returns tab labels but keeps its name and its comment "Tab names shown, in order." (a glossary Avoid word), and the new `labels()` helper in the acceptance tests duplicates it. Rename `tabNames` to `labels` (or similar) in the helpers and drop the local copy. — `test/helpers.js:120` → fixed (test: name the row helper labels after the tab label)
- [ ] Nit: Commit fa4b01e bundles the tests, the fix, the docs and the 0.4.1 version bump in one commit; the plan's Order of work has them as separate steps and playbook rule 18 asks for one logical change per commit. History only; nothing to change in code. — `mods/space-finder/main.js:123` → fixed (test: tab rows and search read the tab label)

## Round 2 — 2026-12-17T15:43Z — 6476d65

Checked: `npm test` 104/104 green, `npm run lint` clean, `herdr-app check mods/space-finder` passed. The four Round 1 nits hold: the `"ctx"` Row typedef has `label: string`, RECIPE says the tab label truncates first, `tabNames` became `labels` in `test/helpers.js` with no local copy left, and fa4b01e is split into helper tests, regression tests, fix, recipe, release and rename commits. `clean` and `tabLabel` still diff against `~/.config/herdr-app/mods/tabs/main.js` lines 14-28 with only `export`, the function name and the comments changed. Bugs, Security, Compliance and Design passes found no Important finding.

- [ ] Nit: The `found()` helper now returns tab labels, but its comment still says "The tab names a query shows", and the glossary lists "tab name" under Avoid for the tab label; the same rename Round 1 asked for `tabNames`. — `test/space_finder.test.js:402` → fixed (test: say tab labels in the found helper's comment)

## Round 3 — 2026-12-17T15:50Z — fc342ba

Checked: `npm test` 104/104 green, `npm run lint` clean, `herdr-app check mods/space-finder` passed. The Round 2 nit holds: the `found()` comment in `test/space_finder.test.js` says "tab labels" (fc342ba changes that line alone). `clean` and `tabLabel` still diff against `~/.config/herdr-app/mods/tabs/main.js` lines 14-28 with only `export`, the function name and the comments changed. No new code use of the Avoid word "tab name"; RECIPE's search line uses it for `TabInfo.name`, as the glossary defines. Bugs, Security, Compliance and Design passes found no finding.

No finding.

## Round 4 — 2026-12-18T09:22Z — 9b84a5e

Checked: `npm test` 155/155 green, `npm run lint` clean, `herdr-app check mods/space-finder` passed. The branch is rebased on `origin/main` 0.5.0 (space folders); 9b84a5e moves the folder tests from `tabNames` to `labels`, and no `tabNames` use remains. `matches()` keeps main's folder name in the fuzzy text, then the tab label, then the tab name only when `named`. `clean` and `tabLabel` still diff against `~/.config/herdr-app/mods/tabs/main.js` lines 14-28 with only `export`, the function name and the comments changed; `leadsByTab` follows the lead rule at line 105. Every Proof test exists. Bugs, Security, Compliance and Design passes found no Important finding.

- [ ] Nit: The delivery account is stale after the rebase: it says "Release 0.4.1" and "104 tests, 104 pass", but the branch releases 0.5.1 (`CHANGELOG.md`, `package.json`) and the suite now runs 155 tests. The plan's 0.4.1 also no longer holds; the bump to 0.5.1 follows main's 0.5.0 and is correct. Update the account before it becomes the pull request body. — `docs/changes/finder-tab-labels/deliver.md:10` → fixed (docs: delivery account for finder-tab-labels after the rebase)
