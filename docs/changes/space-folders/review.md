# Review: space-folders

## Round 1 — 2026-12-18T08:46:42Z — 693aa45

Checks run: `npm test` 132 pass, 0 fail; `npm run lint` clean; `herdr-app check mods/space-finder` passed. Bugs, Security, Compliance and Design passes found no Important finding. Every Proof test the plan names exists.

- [ ] Nit: Criterion 25 says an entry without `of` puts its spaces in no folder, but the code and the test apply the `match` rules when `of` is missing and `list` is present (the test expects folder `w`). The built behaviour follows the verbatim `folderOf` and is the better one; correct the criterion's wording in `plan.md` so the plan and the test agree. — `test/folder_of.test.js:58` → fixed (Name the broken-data rule as built: no of still applies the rules)
- [ ] Nit: The integration tests for criteria 13 and 14 have only one block that matches (`journ` matches only journal; `t117` matches only caren), so they do not prove that the best block ranks above other blocks. Only the `folderBlocks` unit tests prove it. Add a second matching block with a lower score to each test. — `test/space_finder_folders.test.js:85` → fixed (Prove folder ranking against a second matching folder)
- [ ] Nit: The space `~` in a colored folder now takes the folder color, because `r.color` wins over `spaceColor()`, which returns `dim` for `~`. `RECIPE.md` still says "The space named `~` uses the `dim` color". Either keep `dim` for `~` or update `RECIPE.md`. — `mods/space-finder/main.js:627` → fixed (Put folder headers first in the recipe's row list and drop the block wording)
- [ ] Nit: In `RECIPE.md`, the folder-header bullet sits after the action rows, below a blank line, in a list titled "Rows in the list, in this order". Folder headers come before their trees, not after the action rows. Move the bullet up beside the space head. — `RECIPE.md:26` → fixed (Put folder headers first in the recipe's row list and drop the block wording)
- [ ] Nit: `RECIPE.md` uses "blocks" as a reader-facing term, but the plan's Design says "block" is a code word only, not a glossary term. Say "a folder header and its trees" instead, or add the term to `GLOSSARY.md`. — `RECIPE.md:77` → fixed (Put folder headers first in the recipe's row list and drop the block wording)

## Round 2 — 2026-12-18T09:30:00Z — 715cbdd

Checks run: `npm test` 133 pass, 0 fail; `npm run lint` clean; `herdr-app check mods/space-finder` passed. Every round 1 nit holds in its fixing commit: criterion 25 and its Proof name match the test; the criterion 13 and 14 integration tests now rank a second matching folder below the best one; `RECIPE.md` lists the folder header first, says a folder color wins over `dim` for `~` (proved by a new test), and no longer uses "block" for readers. Bugs, Security, Compliance and Design passes on the full diff against `origin/main` found no new finding. No existing test was weakened, skipped or deleted.
