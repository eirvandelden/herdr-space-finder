# Delivery account: finder-tab-labels

Delivery: autonomous, Codex: no. Coordinator: Claude (terminal t27m).

## Behaviour delivered

- Every space finder tab row shows the tab label, the same text as the tab bar: a given name, else the lead pane's program name, else `Terminal`. An agent's telling live title replaces it for an unnamed tab or a tab named after its program.
- A search matches the tab label, plus the tab's own name only when someone named the tab. An unnamed tab is no longer found by its position (`1`, `2`).
- `tabLabel` and `clean` are copied from Herdr's tabs mod `label()` and `clean()`; only `export`, the function name and the comments differ. `leadsByTab` picks each tab's lead pane once per `matches()`: the first agent pane, else the first pane.
- Release 0.5.1 in `CHANGELOG.md` and `package.json`. The plan named 0.4.1; space-folders released 0.5.0 on `main` first, so the fix follows it as 0.5.1. `RECIPE.md` describes the tab label. `GLOSSARY.md` gains the term Tab label.

## Evidence

- Regression tests first: at `test: tab rows and search read the tab label` the suite runs 90 tests with 8 failing (the new acceptance tests); with the fix all pass.
- Hand check after the rebase: the finder opened on the blocked filter with the MySetup folder header and an unnamed agent tab labelled with its live title (`Hard-to-reach symbols plan`); folders and tab labels work together.
- Hand check in the live herdr-app window, before the rebase: the branch's mod loaded under a temporary second name, filter `all`, rows compared with the tab bar, then closed and unlinked. Named tabs keep their names; unnamed agent tabs show live titles (`Finder-tab-labels plan`, `Caren3 integration in slicing`); an unnamed shell tab shows `zsh`. Two shell tabs (OnsClient, Slicing) read `1` because their given name is `1`; the layout's tab bar (`tabs-right`) runs the same `label()` and lead rule, so it reads `1` there too.

## Check results

- `npm test`: 155 tests, 155 pass (after the rebase onto space-folders).
- `npm run lint`: clean.
- `herdr-app check mods/space-finder`: passed.
- No Brakeman or Bundler Audit: the repository has no Ruby.

## Review outcome

- Round 1 (Claude reviewer): four nits, all fixed. The `"ctx"` Row typedef gained `label`; RECIPE says the tab label truncates first; `tabNames` became `labels` with no local copy; the bundled commit was split into tests, fix, recipe and release commits.
- Round 2: one nit, fixed (the `found()` helper comment says tab labels).
- Round 3: no finding.
- Rebase: the merge of space-folders (0.5.0) conflicted. The branch is rebased on `main`; the search text keeps the folder name, then the tab label, then the tab name only when named. The folder tests moved from `tabNames` to `labels`.
- Round 4: one nit, fixed (this account named 0.4.1 and 104 tests).

## Limitations

- The label rules are a copy of Herdr's tabs mod; a herdr-app update that changes `label()` makes the finder drift until the copy is updated. The single-file rule forbids importing it.
- A tab whose given name is a number still shows that number, as the tab bar does.
- Search was not typed in the live window; the stub tests cover search by label and by position.
