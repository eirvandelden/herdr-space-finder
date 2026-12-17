# Delivery account: search-terminal-id

## Behaviour delivered

- In search mode, a query whose part after any `machine/` is `t`, a digit, then base-36 characters matches terminal ids by prefix, case-insensitively. `t117` finds the tab that holds terminal `t117`; `t11` finds every tab with an id that starts with it; `t51` finds `t51` here and `vps/t51` on a machine; `vps/t51` finds only the remote one.
- A tab's ids are its pane terminals plus the live sub-agents whose parent chain reaches one. The walk stops at a terminal with its own pane, so no terminal lists under two tabs.
- An exact id ranks above a prefix, and both above every fuzzy match in the same group. A tree still ranks as one unit, and an id match follows the filter group, divider and chip count rules like any match. `t` and `te` stay fuzzy-only.
- Enter or click on an id-matched row runs `tab.select`, then `pane.focus {pane}` with the pane of the best hit (exact, then pane terminal, then pane order; a sub-agent uses its nearest ancestor with a pane). A row matched only by text selects the tab, as before.
- Every tab row shows its terminal ids after the agent names, dim; ids the query matches are drawn in the foreground color. The label does not shrink; the tab name truncates first.
- New exports in `mods/space-finder/main.js`: `terminalsByTab`, `idMatch`, `ID_PREFIX`, `ID_EXACT`. `matches()` reads `panes()` and `terminals()` once per call.
- Docs: README, RECIPE, CHANGELOG, header comment, GLOSSARY term **Terminal id**. Release 0.4.0 in `CHANGELOG.md`, `package.json` and `package-lock.json`.

## Evidence

- Host check, pass: in the running herdr-app, with an agent layout block visible, `tab.select` on an inactive two-pane tab and then `pane.focus {pane}` with the second pane's id left that tab and that pane focused (`herdr-app status`), not the layout block. The view was restored afterwards.

## Check results

- Tests: `npm test`, 82 pass, 0 fail.
- Lint: `npm run lint`, clean.
- Mod load: `herdr-app check mods/space-finder`, passed.

## Review outcome

- Round 1 (Claude): no Important findings; four Nits. Fixed the double `terminals()` read (`Read the terminal list once per search`, with a regression test) and the RECIPE order (`Explain the fuzzy query before the id match in the recipe`).
- Round 2 (Claude): two Nits, both fixed: `Prove that Enter on a fuzzy-only row focuses no pane` and `docs: sign idLabel in the plan for search-terminal-id`.
- Round 3 (Claude): clean, no findings. Codex review not enabled for this change.
- Plan critique (fresh Claude): nine findings, all fixed before acceptance.

## Limitations

- The remote check did not run: no machine was connected. That a remote pane's terminal id carries its machine prefix (`vps/t51`) is covered only by tests against fixture data.
- The finder was not driven end to end in herdr-app: the installed mod links to a separate copy, not this branch. The host calls were verified directly, and the finder logic by the stub tests.
