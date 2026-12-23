# Delivery account: compact-finder-rows

## Behaviour delivered

- A space that shows exactly one tab takes one finder row, a collapsed row: tree glyph when nested, status glyph, avatar, breadcrumb, `·`, tab label, then status word, agents and terminal ids.
- A main checkout with no shown tab drops into the breadcrumb when one one-tab worktree space is all its tree shows (`Dotfiles › semicolon-space-key`).
- A folder block that shows one row drops its folder header; the folder glyph and name start the breadcrumb (`MySetup › …`, `Work · vps › …`).
- Spaces with two or more shown tabs keep their space head; folders with two or more rows keep their header.
- A collapsed row's avatar is its own space, in the folder color inside a colored folder, else the space color, as the space head and the sidebar do.
- The space finder window is 800px wide, up from 640px.
- Search scoring, tree order and folder order are unchanged.

## Evidence

- `npm test`: 382 pass, 0 fail, at `dba9302`.
- `npm run lint` (ESLint): clean, at `dba9302`.
- `herdr-app check mods/space-finder`: passed, at `dba9302`.
- Changelog check (`script/semver/bin/surface.js`): the reviewer ran it; the fragment's `level: minor` is accepted.
- herdr-app hand check, partial: a second herdr-app window drew collapsed rows, the `└─` tree glyph on a nested collapsed row, and the even width split between breadcrumb and tab label; folders with two or more rows kept their headers.

## Limitations

- The hand check from plan step 7 was only partly done. The screenshot case (no blocked tab at the time), a one-row folder without its header, the colored-folder colors and the 800px width were not seen in herdr-app.
- Relaunched test windows (`HERDR_APP_HOME` scratch home) failed to draw any finder, `origin/main`'s included, and another mod too, with `interrupted`. That failure lies outside this branch. Etienne chose to deliver with this limit.

## Review outcome

- Plan critique: one round (fresh Claude), 8 findings, all fixed before acceptance.
- Code review: five rounds by the Claude reviewer, no Codex.
  - Round 1: 2 Important (a weakened terminal-id test, an unproven own-space avatar) and 3 Nits; all fixed.
  - Round 2: no findings.
  - Round 3, after the rebase onto `origin/main` (Release 0.10.0, release commit dropped, fragment added): no findings.
  - Round 4, after the 800px width: 1 Nit (fragment line order); fixed.
  - Round 5: no findings.

## History

- Plan accepted 2026-12-18. Rebased onto `origin/main` on 2026-12-23; the `Release 0.6.0` commit was dropped in favour of `changelog.d/compact-finder-rows.md`, as the new release-on-merge rule requires.
- The 800px width was added on 2026-12-23 at Etienne's request after the first hand check, with a dated plan Decision.
