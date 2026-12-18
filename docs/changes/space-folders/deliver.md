# Delivery account: space-folders

## Behaviour delivered

- When the space-folders mod runs, the finder shows its folders. Each group (filter group, earlier fold, other-filter group) shows a folder header above that folder's trees. A folder with no tab in a group shows no header there.
- Order without a query: a folder that holds a blocked tree comes first, then sidebar order. Sidebar order is this computer's folders in list order, then its trees in no folder, then each other machine by name the same way. With a query, the folders and the trees in no folder go by best score, sidebar order on a tie. Inside a folder, trees keep today's order.
- A space goes in the folder its `of` entry names (`""` and an unknown id mean none), else in the folder whose `match` rules reach deepest into its place. A worktree space follows its main checkout. A remote space uses its own machine's folders, under a `Work · vps` header. Folders of two machines never merge.
- The folder name leads each tab's fuzzy text: `work` finds the Work folder's tabs, and `work car` finds caren's.
- A space in a colored folder shows that color on its avatar, worktrees and `~` included. The header shows `folder.svg` in the folder's color, `dim` for a grey folder.
- Folder data is copied once at open. The sidebar's fold is ignored. Without shared `space-folders`, nothing changes.
- The folder rules are copied from jankeesvw/herdr-space-folders `folders.js` at `ef14c74` (MIT, `LICENSE-SPACE-FOLDERS`). `rule`, `reach`, `deepest` and `folderOf` are byte-identical to the source.
- Docs: `AGENTS.md`, `README.md`, `RECIPE.md`, `GLOSSARY.md` (Folder, Folder header), `CHANGELOG.md`, version 0.5.0.

## Evidence

- `herdr-app check mods/space-finder`: passed.
- Live data: the branch's finder ran on the live window's 94 spaces (`herdr-app ls`), the real `~/.config/herdr-space-folders.json` and real git answers. Spaces grouped under Work, MySetup, Homelab, Developing my Apps, D&D, Games and Apps, in sidebar order. Caren's worktrees nested under Caren inside Work, in Work's color. Folded folders showed their tabs. `work` put Work first, and `my dot` found MySetup's Dotfiles first. Down and Up never rested on a folder header.

## Check results

- Tests: `npm test`, 133 pass, 0 fail.
- Lint: `npm run lint`, clean.
- No Brakeman or Bundler Audit: this is a JavaScript mod without Ruby. `npm ci` reported 0 vulnerabilities.

## Review outcome

- Round 1 (Claude): 5 nits, no Important finding, all fixed: the recipe row order and wording, stronger ranking tests, the `~` color test, and criterion 25 worded as built.
- Round 2 (Claude): clean. Codex did not run, as the plan records `Codex: no`.
- Plan critique round 1 (Claude): 14 findings, all fixed before acceptance.

## Limitations

- Not seen in the real herdr-app window. The live app runs the installed mod copy, and relinking it needs Etienne. The real folder glyph, the real colors and the key routing still need a look.
- A machine that the sidebar files under a folder on this computer (`machineFolder`) shows under its own folders or loose in the finder, in its own color.
