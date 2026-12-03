# Review: gallery-listing

## Round 1 — 2026-12-03T08:22Z — dacade3

- [ ] Important: The idle glyph color is wrong. The recipe says "Idle: `○` in `dim`" and leaves `idle` out of the Built from theme color list (`RECIPE.md:80`). `main.js:342` colors the glyph with `t[st] ?? t.dim`, and `herdr.d.ts:343` lists `idle` as a theme color, so an idle tab uses the `idle` color and the `dim` fallback never applies to it. A fresh build draws idle tabs in the wrong color. Fix: "Idle: `○` in the `idle` color", and add `idle` to the color list. `dim` stays right for "no status". — `RECIPE.md:34` → fixed (Correct the recipe's idle color, ctrl keys and row details)
- [ ] Important: "Other ctrl keys do nothing" contradicts `main.js:252-254`. `onKey()` returns before `cx.stop_propagation()` for every ctrl key other than `d`, and for ctrl-d off a tab row, so these keys pass on unhandled: to the search input in search mode and to Herdr's own bindings. A build that follows the recipe and swallows them breaks input editing keys and host shortcuts while the finder is open. The ctrl branch also runs before the mode check, so ctrl-d closes the tab in search mode too (the README Keys table says so); the recipe lists ctrl-d only under filter mode. Fix: say these keys pass through unhandled, and list ctrl-d under search mode as well. — `RECIPE.md:50` → fixed (Correct the recipe's idle color, ctrl keys and row details)
- [ ] Nit: "Three action rows" is wrong: `main.js:236-238` adds "new tab", "new space", then one row per connected machine, so two plus one per machine. — `RECIPE.md:23` → fixed (Correct the recipe's idle color, ctrl keys and row details)
- [ ] Nit: "the working folder of the space's first pane" is imprecise: `main.js:77` takes the first pane of the space that has a `cwd`, else the space's folder. — `RECIPE.md:76` → fixed (Correct the recipe's idle color, ctrl keys and row details)
- [ ] Nit: "padding 10px" is horizontal only (`px(10)` at `main.js:493` and `main.js:385`). The search field has no vertical padding; its height is the fixed 36px. Same for the space head at `RECIPE.md:18`. — `RECIPE.md:13` → fixed (Correct the recipe's idle color, ctrl keys and row details)
- [ ] Nit: Hover detail is incomplete, and the guide asks for what hovers do: the Esc button text turns `foreground` on hover (`main.js:490`); every chip gets a `hover` background under the pointer (`main.js:472`); the action rows get a `hover` background on the cursor and under the pointer (`main.js:433-434`). — `RECIPE.md:11` → fixed (Correct the recipe's idle color, ctrl keys and row details)
- [ ] Nit: The finder also removes `space.colors` entries for spaces that no longer exist (`main.js:21-30`). Watch out (`RECIPE.md:90`) says only "reads and writes"; name the pruning, since other mods read that key. — `RECIPE.md:78` → fixed (Correct the recipe's idle color, ctrl keys and row details)

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `dacade3`.

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses and its key `ctrl-shift-s` is in `README.md`; `npm test` and `npm run lint` pass.

Claim-by-claim source check (plan Proof). Every claim not named above has a backing line:

- Name paragraph and filters: `main.js:5-7`, `main.js:61-67`, `main.js:125`. Image: `preview.png`.
- What you see: window and width `mod.json`; padding, gap, background, text size `main.js:485-488`; title and Esc button `main.js:490`; chips `main.js:461-478`, `main.js:491`; search field `main.js:128`, `main.js:493-495`; list height, margin and scroll `main.js:367-380`, `main.js:504-506`.
- Rows: head `main.js:383-397`, `main.js:362`; dim head `main.js:220`; tree glyphs and indent `main.js:222-225`, `main.js:386`, `main.js:445`; tab row `main.js:439-458`; team count `main.js:174-179`; earlier fold `main.js:403-417`, `main.js:232`; "none" text `main.js:399-401`, `main.js:235`; action rows `main.js:420-437`, `main.js:236-238`.
- Space colors and avatar: `main.js:13`, `main.js:19-45`.
- Status glyphs (idle excepted): `main.js:340-343`, `main.js:456-457`.
- Opening and cursor start: `main.js:124-126`, `main.js:140-141`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`.
- Keys: `main.js:247-277`; search typing and submit `main.js:129-134`; clicks `main.js:280-293`, `main.js:473-477`, `main.js:490`.
- Search and order: `main.js:71`, `main.js:81-104`, `main.js:182-194`, `main.js:203-234`.
- Nesting: `main.js:195-202`, `main.js:106-112` (the repo key holds the machine).
- Git answers: `main.js:295-332`; `AGENTS.md` Domain.
- Built from: `mod.json`; imports `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:22-30`, `main.js:69`, `main.js:127`, `main.js:326-327`; icons `main.js:341`, `main.js:494`; key `keys.json`.
- Watch out: `exec` on another machine through herdr-core `herdr.d.ts:12`; no HTTP call (no `fetch` in `main.js`); QuickJS, one file, path imports, symlinks, Esc in search `AGENTS.md` Gotchas; `leave()` `main.js:154-157`; `cx.timer.after` `main.js:141`; `ctrl-shift-f` find bar and `terminal` over `global` `~/.config/herdr-app/AGENTS.md:567` and `:580`; row heights `main.js:362`.
- Done when: matches the behaviour above; `chk` is a subsequence of `checkout`.

Cursor-start wording vs `render()` (`this.at === null` branch, `main.js:353-356`) and `home()` (`main.js:160-161`): matches. The current tab is found only among shown rows; else `home()` takes the first `ctx` row; else `Math.max(0, -1)` gives the first pickable row.

Git-failure wording vs `learn()` (`main.js:315-332`): matches. A rejected `exec` returns in the `catch`; a non-zero exit without "not a git repository" returns before any write; that message caches `null`, and a `null` answer leaves the space flat (`main.js:196`, `main.js:199`).

Security: no finding. No code changes; `preview.png` is the existing demo still; no real space, tab, user or host name in the new files.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.

## Round 2 — 2026-12-03T08:24Z — 0061f0e

- [ ] Important: "Esc keeps the query and shows the filter keys again" has no backing line. The chip row renders in both modes (`main.js:491`); Esc in search mode only sets `mode` to filter and refocuses the list (`main.js:258-260`, `main.js:335-337`), and the search field border turns from `accent` back to `border` (`main.js:493`). A fresh build that follows the recipe hides the chips in search mode, or a tester looks for chips that never left. Fix: "Esc keeps the query, the search field border turns back to `border`, and `b d w i a` set the filter again." — `RECIPE.md:115` → fixed (Correct the recipe's Esc, modifier, tie and word-start details)
- [ ] Nit: "Keys with the alt or platform modifier pass through unhandled" is too broad. Esc, Up and Down are handled before the modifier check (`main.js:257-263`), so alt-Esc closes and alt-Up moves the cursor. Only the filter letters, `/` and Enter pass through with alt or platform. — `RECIPE.md:50` → fixed (Correct the recipe's Esc, modifier, tie and word-start details)
- [ ] Nit: "the color … that the fewest spaces use" leaves ties open. `reduce` with `<` keeps the first color in list order on a tie (`main.js:27`), and `main.js:17-18` relies on every mod using the same order so they agree. Name the tie rule: "the first in that order on a tie". — `RECIPE.md:80` → fixed (Correct the recipe's Esc, modifier, tie and word-start details)
- [ ] Nit: A chip click also puts the cursor on the first tab row (`main.js:475`), as the `b d w i a` keys do; the Clicks line says only "A chip sets the filter". — `RECIPE.md:61` → fixed (Correct the recipe's Esc, modifier, tie and word-start details)
- [ ] Nit: The word-start bonus also applies at the start of the text (`main.js:95`, `j === 0`), and "a space" is any whitespace (`\s` at `main.js:71`). — `RECIPE.md:65` → fixed (Correct the recipe's Esc, modifier, tie and word-start details)

1 more nit not listed.

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `0061f0e` apart from this file. All seven round 1 findings are fixed in `0061f0e`; each fix matches its source line (`main.js:342` with `herdr.d.ts:344` for `idle`; `main.js:252-254` and `main.js:275` for ctrl keys; `main.js:236-238`, `main.js:77`, `main.js:385`/`main.js:493`, `main.js:472`/`main.js:490`/`main.js:433-434`, `main.js:21-30` for the nits).

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses and `ctrl-shift-s` is in `README.md`; `herdr.dev/mods` in `README.md`; `package.json` and `package-lock.json` root both `0.2.0`; `npm test` (33 pass) and `npm run lint` pass.

Claim-by-claim source check (plan Proof), on the full `RECIPE.md` at `0061f0e`:

- Name paragraph: `main.js:5-7`, `main.js:61-67`, `main.js:125`, `main.js:195-202`. Image: `preview.png`.
- What you see, frame: `mod.json` (window, 640); `main.js:485-488`.
- Title and Esc button: `main.js:490`. Chips: `main.js:461-478`, `main.js:491`. Search field: `main.js:128`, `main.js:493-495`. List: `main.js:367-380`, `main.js:504-506`, `main.js:515`.
- Space head: `main.js:383-397`, `main.js:220`, `main.js:42-45`. Worktree head and glyphs: `main.js:222-225`, `main.js:386`, `main.js:445`. Tab row: `main.js:439-458`, `main.js:174-179`. Earlier fold: `main.js:403-417`, `main.js:228-233`. None line: `main.js:399-401`, `main.js:235`. Action rows: `main.js:420-437`, `main.js:236-238`.
- Space colors: `main.js:13`, `main.js:33-37`.
- Status glyphs: `main.js:340-343` with `herdr.d.ts:101`, `herdr.d.ts:344`.
- Opening: `main.js:124-126`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`, `main.js:139-141`, `main.js:335-337`.
- Keys, filter mode: `main.js:247-277`. Pass-through to the handlers above: `gpui-kit.d.ts:758`. Keys, search mode: `main.js:129-134`, `main.js:257-263`, `main.js:274`.
- Clicks: `main.js:280-293`, `main.js:453`, `main.js:473-477`, `main.js:490`.
- Search and order: `main.js:71`, `main.js:81-104`, `main.js:182-194`, `main.js:203-234`; "agent status" of a space: `herdr.d.ts:147`.
- Nesting: `main.js:106-112`, `main.js:195-202`. Git answers: `main.js:127`, `main.js:315-332`; `AGENTS.md` Domain.
- Built from: `mod.json`; `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:75-79`, `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:20-31`, `main.js:69`, `main.js:326-327`; icons `main.js:341`, `main.js:494`; theme colors `main.js:340-516`; key `keys.json`.
- Watch out: `exec` `on` `herdr.d.ts:14`; no `fetch` in `main.js`; `space.colors` pruning `main.js:21-23`; git failure `main.js:318-327`; copy rule `main.js:328`; QuickJS, one file, path imports, symlinks, Esc in search, `rows()`/`onKey()` `AGENTS.md` Gotchas and Domain; `close(cx)` reserved `herdr.d.ts:492`, `main.js:154-157`; `cx.timer.after` `main.js:141`; `ctrl-shift-f` find bar `~/.config/herdr-app/AGENTS.md:580`, `terminal` over `global` `:549-550`; row heights `main.js:362`.
- Done when: `main.js:125`, `main.js:270-272`, `main.js:266-268`, `main.js:81-104` (`chk` is a subsequence of `checkout`), `main.js:224`, `main.js:252-256`, `main.js:269`/`main.js:134`. Exception: the "shows the filter keys again" clause, reported above.

Security: no finding. No code changes; no real space, tab, user or host name in the new files.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.

## Round 3 — 2026-12-03T08:27Z — 032c329

- [ ] Nit: "A new answer shows the next time the finder opens" reads as if no answer reaches the open finder. `main.js:328-331` copies a first answer, for a place with no entry in `this.git`, into the open finder at once and redraws; only a changed answer waits for the next open (`main.js:127`). `RECIPE.md:98` says it right, so the two lines disagree. Fix: "A changed answer shows the next time the finder opens; a first answer for a place with no entry shows at once." — `RECIPE.md:71` → fixed (Complete the recipe's git answer, wheel, key match and color rules)
- [ ] Nit: The mouse wheel is missing. When the rows overflow the list, the wheel scrolls it, and the cursor moves to the nearest row that stays in view, so the next frame does not scroll back (`main.js:507-514`). The list line names only the scroll that follows the cursor. — `RECIPE.md:14` → fixed (Complete the recipe's git answer, wheel, key match and color rules)
- [ ] Nit: The recipe does not say which key field the filter letters and `/` match. `main.js:265` lowercases `e.key_char ?? e.key`: the typed character, not the printed key (`gpui-kit.d.ts:463-468`). So `B` sets the filter too, and `/` works on a layout where it takes shift. A build that matches `e.key` misses `/` on such layouts, the Dvorak check in `AGENTS.md` Gotchas. Fix: add it to Watch out. — `RECIPE.md:45` → fixed (Complete the recipe's git answer, wheel, key match and color rules)
- [ ] Nit: Only the six names and `#rrggbb` are covered. A stored color name outside the six, which another mod can write to `space.colors`, resolves through the theme (`t[c]`, `main.js:36`), for example `ansi9`. A build that maps only the six draws nothing for it. Fix: "Another stored name is a theme color." — `RECIPE.md:25` → fixed (Complete the recipe's git answer, wheel, key match and color rules)

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `032c329` apart from this file. All five round 2 findings are fixed in `032c329`, and each fix matches its source: `main.js:257-260`, `main.js:335-337`, `main.js:491`, `main.js:493` for the Esc line; `main.js:257-264` for the modifiers; `main.js:27` for the tie; `main.js:475` for the chip click; `main.js:71`, `main.js:95` for the word start.

Round 2's unlisted nit: round 2 did not record which nit it was. This round lists every nit it found, four, under the cap.

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^# \|^## ' RECIPE.md` (six sections in order); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses, its key `ctrl-shift-s` is in `README.md:42`; `herdr.dev/mods` in `README.md:28`; `package.json` and `package-lock.json` root both `0.2.0`; `npm test` (33 pass) and `npm run lint` pass.

Claim-by-claim source check (plan Proof), on the full `RECIPE.md` at `032c329`. No claim lacks a backing line:

- Name paragraph: `main.js:5-7`, `main.js:61-67`, `main.js:125`, `main.js:195-202`. Image: `preview.png`.
- Frame: `mod.json` (window, 640); `main.js:485-488`.
- Title and Esc button with hover: `main.js:490`. Chips: `main.js:461-478`, `main.js:491`. Search field: `main.js:128`, `main.js:493-495`. List: `main.js:367-380`, `main.js:504-506`, `main.js:515`.
- Space head: `main.js:383-397`, `main.js:220`, `main.js:42-45`. Worktree head and glyphs: `main.js:222-225`, `main.js:386`, `main.js:395`, `main.js:445`. Tab row: `main.js:439-458`, `main.js:174-179`. Earlier fold: `main.js:403-417`, `main.js:228-233`. None line: `main.js:399-401`, `main.js:235`. Action rows: `main.js:420-437`, `main.js:236-238`.
- Space colors: `main.js:13`, `main.js:33-37`.
- Status glyphs: `main.js:340-343`; `herdr.d.ts:101`, `herdr.d.ts:344`.
- Opening: `main.js:124-126`, `main.js:139-141`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`, `main.js:335-337`.
- Keys, filter mode: `main.js:252-276`. Keys, search mode: `main.js:129-134`, `main.js:252-263`, `main.js:274`. Clicks: `main.js:280-293`, `main.js:453`, `main.js:473-477`, `main.js:490`.
- Search and order: `main.js:71`, `main.js:81-104`, `main.js:182-194`, `main.js:203-234`; space status as most urgent agent status `herdr.d.ts:147-148`, so a blocked tab makes its tree busy.
- Nesting and trees: `main.js:106-112`, `main.js:195-213`. Git answers: `main.js:127`, `main.js:315-332`; `AGENTS.md:12`.
- Built from: `mod.json`; `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:75-79`, `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:20-31`, `main.js:69`, `main.js:326-327`; tie rule `main.js:27`; icons `main.js:341`, `main.js:494`; theme colors `main.js:340-516`; key `keys.json`.
- Watch out: `exec` `on` `herdr.d.ts:14`; no `fetch` or `http` in `main.js` (grep empty); `workspace-chrome` shipped `~/.config/herdr-app/AGENTS.md:185`; `space.colors` pruning `main.js:21-23`; git failure `main.js:318-327`; copy rule `main.js:328`; QuickJS, no DOM, one file, path imports, symlinks, Esc by hand `AGENTS.md:26-32`; `close(cx)` reserved `herdr.d.ts:492`, `main.js:154-157`; `cx.timer.after` `main.js:141`; `stop_propagation()` `main.js:275`; `rows()`/`onKey()` `AGENTS.md:14`; `ctrl-shift-f` find bar `~/.config/herdr-app/AGENTS.md:580`, `terminal` over `global` `:549-550`; row heights `main.js:362`.
- Done when: `herdr-app check` `~/.config/herdr-app/AGENTS.md:502`; `main.js:125`, `main.js:353-356`, `main.js:270-272`, `main.js:81-104` (`chk` is a subsequence of `checkout`), `main.js:257-261`, `main.js:493`, `main.js:224`, `main.js:252-256`, `main.js:269`/`main.js:134`.

Cursor-start wording vs `render()` (`main.js:353-356`) and `home()` (`main.js:160-161`): matches. Git-failure wording vs `learn()` (`main.js:315-332`): matches.

Security: no finding. No code changes; no real space, tab, user or host name in the new files.

Compliance: the diff touches exactly the files the plan names; `mods/` and `test/` are unchanged.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.

## Round 4 — 2026-12-03T08:31Z — 0675223

- [ ] Nit: The Dvorak example is wrong. Dvorak types `/` without shift, so it is no "layout where it takes shift". The claim itself holds: `main.js:265` matches `(e.key_char ?? e.key).toLowerCase()`, and `key_char` is the typed character while `key` is the printed key (`gpui-kit.d.ts:464-468`). Dvorak belongs to the printed-key case, the check in `AGENTS.md:32`. A layout where `/` takes shift is, for example, German QWERTZ (shift-7). Fix: "`/` works on a layout where the printed key is not `/`, such as Dvorak, and on one where `/` takes shift." — `RECIPE.md:104` → fixed (Correct the recipe's Dvorak example for the slash key)

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `0675223` apart from this file. All four round 3 findings are fixed in `0675223`, and each fix matches its source: `main.js:127` with `main.js:328-331` for the git answer line; `main.js:368`, `main.js:507-514` for the wheel; `main.js:264-265` with `gpui-kit.d.ts:464-468` for the key match (the Dvorak example aside, reported above); `main.js:36` with `herdr.d.ts:344` (`ansi0..ansi15`) for another stored name.

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^# \|^## ' RECIPE.md` (six sections in order, `preview.png` at `RECIPE.md:5`); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses, its key `ctrl-shift-s` is in `README.md:42`; `herdr.dev/mods` in `README.md:28`; `package.json` and `package-lock.json` root both `0.2.0`; `npm test` (33 pass, 0 fail) and `npm run lint` pass.

Claim-by-claim source check (plan Proof), on the full `RECIPE.md` at `0675223`. No claim lacks a backing line:

- Name paragraph: `main.js:5-7`, `main.js:61-67`, `main.js:125`, `main.js:195-202`. Image: `preview.png`.
- Frame: `mod.json` (window, 640); `main.js:485-488`.
- Title and Esc button with hover: `main.js:490`. Chips: `main.js:461-478`, `main.js:491`. Search field: `main.js:128`, `main.js:493-495`. List, scroll and wheel: `main.js:367-375`, `main.js:504-515`.
- Space head: `main.js:383-397`, `main.js:207`, `main.js:220`, `main.js:42-45`. Worktree head and glyphs: `main.js:222-225`, `main.js:386`, `main.js:395`, `main.js:445`. Tab row: `main.js:439-458`, `main.js:174-179`. Earlier fold: `main.js:403-417`, `main.js:228-233`. None line: `main.js:399-401`, `main.js:235`. Action rows: `main.js:420-437`, `main.js:236-238`.
- Space colors: `main.js:13`, `main.js:33-37`; `herdr.d.ts:344`.
- Status glyphs: `main.js:340-343`; `herdr.d.ts:344`.
- Opening: `main.js:124-126`, `main.js:139-141`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`, `main.js:335-337`.
- Keys, filter mode: `main.js:252-276`. Keys, search mode: `main.js:129-134`, `main.js:252-263`, `main.js:274`. Clicks: `main.js:280-293`, `main.js:453`, `main.js:473-477`, `main.js:490`.
- Search and order: `main.js:71`, `main.js:81-104`, `main.js:182-194`, `main.js:203-234`; space status `herdr.d.ts:147-148`.
- Nesting and trees: `main.js:106-112`, `main.js:195-213`. Git answers: `main.js:127`, `main.js:315-332`; `AGENTS.md:12`.
- Built from: `mod.json` (quoted exactly); `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:75-79`, `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:20-31`, `main.js:69`, `main.js:326-327`; tie rule `main.js:27`; icons `main.js:341`, `main.js:494`; theme colors `main.js:340-516`; key `keys.json`.
- Watch out: `exec` `on` `herdr.d.ts:14`; no `fetch` or `http` in `main.js`; `workspace-chrome` shipped `~/.config/herdr-app/AGENTS.md:185`; `space.colors` pruning `main.js:21-23`; git failure `main.js:318-327`; copy rule `main.js:328`; QuickJS, no DOM, one file, path imports, symlinks, Esc by hand `AGENTS.md:26-32`; `close(cx)` reserved `herdr.d.ts:492`, `main.js:154-157`; `cx.timer.after` `main.js:141`; `stop_propagation()` `main.js:275`; key match `main.js:265`; `rows()`/`onKey()` `AGENTS.md:14`; `ctrl-shift-f` find bar `~/.config/herdr-app/AGENTS.md:580`, `terminal` over `global` `:549-550`; row heights `main.js:362`.
- Done when: `herdr-app check` `~/.config/herdr-app/AGENTS.md:502`; `main.js:125`, `main.js:353-356`, `main.js:270-272`, `main.js:81-104` (`chk` is a subsequence of `checkout`), `main.js:257-261`, `main.js:493`, `main.js:224`, `main.js:252-256`, `main.js:269`/`main.js:134`.

Cursor-start wording vs `render()` (`main.js:353-356`) and `home()` (`main.js:160-161`): matches. Git-failure wording vs `learn()` (`main.js:315-332`): matches.

Security: no finding. No code changes; no real space, tab, user or host name in the new files.

Compliance: the diff touches exactly the files the plan names; `mods/` and `test/` are unchanged.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.

## Round 5 — 2026-12-03T08:31Z — f4a180e

- [ ] Nit: "The finder focuses the list at once and again after 600 ms" is wrong for the second focus. `main.js:141` calls `refocus()`, and `refocus()` focuses the search field in search mode and the list only in filter mode (`main.js:335-338`). A build that follows the recipe focuses the list after 600 ms, so a person who presses `/` within 600 ms of opening loses the search field. Fix: "The finder focuses the list at once. After 600 ms it focuses again: the list in filter mode, the search field in search mode." — `RECIPE.md:41` → fixed (Correct the recipe's second focus and git cache pruning)
- [ ] Nit: The recipe names pruning only for `space.colors`. Each git answer write also drops the `space-finder.git` entries of places that no longer exist (`main.js:326-327`). A build without it lets the cache grow with every folder a space has used. Fix: add "Each write to `space-finder.git` keeps only the answers for current places." to Watch out, next to the `space.colors` pruning. — `RECIPE.md:92` → fixed (Correct the recipe's second focus and git cache pruning)

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `f4a180e` apart from this file. The round 4 finding is fixed in `f4a180e`: `RECIPE.md:104` now matches `main.js:264-265` and `gpui-kit.d.ts:463-468` (`key` is the printed key, `key_char` the typed character); Dvorak is the printed-key case, German QWERTZ the shift case, and the modifier check at `main.js:264` ignores shift.

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^# \|^## ' RECIPE.md` (six sections in order, `preview.png` at `RECIPE.md:5`); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses, its key `ctrl-shift-s` is in `README.md:42`, and no `ctrl-shift-f` is left in `README.md`; `herdr.dev/mods` in `README.md:28`; `package.json` and `package-lock.json` root both `0.2.0`; no `fetch` or `http` in `main.js`; `npm test` (33 pass, 0 fail) and `npm run lint` pass.

Claim-by-claim source check (plan Proof), on the full `RECIPE.md` at `f4a180e`. Every claim not named above has a backing line:

- Name paragraph (`RECIPE.md:3`): `main.js:5-7`, `main.js:61-67`, `main.js:125`, `main.js:195-202`. Image (`:5`): `preview.png`.
- Frame (`:9`): `mod.json` (window, 640); `main.js:485-488`.
- Title and Esc button with hover (`:11`): `main.js:490`. Chips (`:12`): `main.js:461-478`, `main.js:491`. Search field (`:13`): `main.js:128`, `main.js:493-495`. List, scroll and wheel (`:14`): `main.js:367-375`, `main.js:380`, `main.js:504-515`.
- Space head (`:18`): `main.js:383-397`, `main.js:207`, `main.js:220`, `main.js:42-45`. Worktree head and glyphs (`:19`): `main.js:222-225`, `main.js:386`, `main.js:395`, `main.js:445`. Tab row (`:20`): `main.js:439-458`, `main.js:174-179`. Earlier fold (`:21`): `main.js:403-417`, `main.js:228-233`. None line (`:22`): `main.js:399-401`, `main.js:235`. Action rows (`:23`): `main.js:420-437`, `main.js:236-238`.
- Space colors (`:25`): `main.js:13`, `main.js:33-37`; `herdr.d.ts:344`.
- Status glyphs (`:31-35`): `main.js:340-343`; `herdr.d.ts:344`.
- Opening (`:39-41`): `main.js:124-126`, `main.js:139-141`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`; the 600 ms clause is reported above.
- Keys, filter mode (`:45-50`): `main.js:252-276`. Keys, search mode (`:54-59`): `main.js:129-134`, `main.js:252-263`, `main.js:274`. Clicks (`:61`): `main.js:280-293`, `main.js:453`, `main.js:473-477`, `main.js:490`.
- Search and order (`:65-70`): `main.js:71`, `main.js:81-104`, `main.js:182-234`; space status `herdr.d.ts:147-148`. Git answers (`:71`): `main.js:127`, `main.js:328-331`; `AGENTS.md:12`.
- Built from (`:75-83`): `mod.json` (quoted exactly); `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:75-79`, `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:20-31`, `main.js:69`, `main.js:326-327`; tie rule `main.js:27`; icons `main.js:341`, `main.js:494`; theme colors `main.js:340-516`; key `keys.json`.
- Watch out (`:89-108`): `exec` `on` `herdr.d.ts:14`; no `fetch` or `http` in `main.js`; `workspace-chrome` shipped `~/.config/herdr-app/AGENTS.md:185`; `space.colors` pruning `main.js:21-23`; git failure `main.js:318-327`; copy rule `main.js:328`; QuickJS, no DOM, one file, path imports, symlinks, Esc by hand `AGENTS.md:26-32`; `close(cx)` reserved `herdr.d.ts:492`, `main.js:154-157`; `cx.timer.after` `main.js:141`; `stop_propagation()` `main.js:275`; key match `main.js:264-265`, `gpui-kit.d.ts:463-468`; `rows()`/`onKey()` `AGENTS.md:14`; `ctrl-shift-f` find bar `~/.config/herdr-app/AGENTS.md:580`, `terminal` over `global` `:549-550`; row heights `main.js:362`.
- Done when (`:112-119`): `herdr-app check` `~/.config/herdr-app/AGENTS.md:502`; `main.js:125`, `main.js:353-356`, `main.js:270-272`, `main.js:81-104` (`chk` is a subsequence of `checkout`), `main.js:257-261`, `main.js:493`, `main.js:224`, `main.js:252-256`, `main.js:269`/`main.js:134`.

Cursor-start wording vs `render()` (`main.js:353-356`) and `home()` (`main.js:160-161`): matches. Git-failure wording vs `learn()` (`main.js:315-332`): matches.

Security: no finding. No code changes; no real space, tab, user or host name in the new files.

Compliance: the diff touches exactly the files the plan names; `mods/` and `test/` are unchanged.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.

## Round 6 — 2026-12-03T08:32Z — 4f530ad

- [ ] Nit: "a 12px `+`" and "a 12px status glyph" read as a 12px text size. `main.js:436` puts the `+` in a 12px-wide cell (`div().w(12)`), and the row sets no text size, so the `+` is 13px text from the window (`main.js:488`). `main.js:342` does the same for `●`, `○` and `·`; only the spinner is 12px in size (`main.js:341`). A fresh build that sets 12px text draws both a size too small. Fix: "a `+` in a 12px-wide cell" and "a status glyph in a 12px-wide cell (the spinner is 12px)". — `RECIPE.md:23` → fixed (Give the recipe's glyph cells and none line their exact sizes)
- [ ] Nit: The "none" line leaves out its horizontal padding. `main.js:401` gives it `px(14)`, so its text lines up with the tab name column (4px margin plus 10px padding on a tab row). The recipe gives every other row its padding. Fix: "(32px, horizontal padding 14px, `dim`)". — `RECIPE.md:22` → fixed (Give the recipe's glyph cells and none line their exact sizes)

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `4f530ad` apart from this file. Both round 5 findings are fixed in `4f530ad`, and each fix matches its source: `RECIPE.md:41` with `main.js:140-141` and `refocus()` at `main.js:335-338` (the list in filter mode, the search field in search mode); `RECIPE.md:92` with `main.js:326-327` (the cache write keeps only the keys in `places`, built from the current spaces at `main.js:300-302`).

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^# \|^## ' RECIPE.md` (six sections in order, `preview.png` at `RECIPE.md:5`); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses, its key `ctrl-shift-s` is in `README.md:42`; `herdr.dev/mods` in `README.md:28`; `package.json`, `package-lock.json` and its root package all `0.2.0`; no `fetch` or `http` in `main.js`; `npm test` (33 pass, 0 fail) and `npm run lint` pass.

Claim-by-claim source check (plan Proof), on the full `RECIPE.md` at `4f530ad`. No claim lacks a backing line; the two nits above are exactness gaps, not unbacked claims:

- Name paragraph (`RECIPE.md:3`): `main.js:5-7`, `main.js:61-67`, `main.js:125`, `main.js:195-202`. Image (`:5`): `preview.png`.
- Frame (`:9`): `mod.json` (window, 640); `main.js:485-488`.
- Title and Esc button with hover (`:11`): `main.js:490`. Chips (`:12`): `main.js:461-478`, `main.js:491`. Search field (`:13`): `main.js:128`, `main.js:493-495`. List, scroll and wheel (`:14`): `main.js:367-375`, `main.js:380`, `main.js:504-515`.
- Space head (`:18`): `main.js:383-397`, `main.js:207`, `main.js:220`, `main.js:42-45`. Worktree head and glyphs (`:19`): `main.js:222-225`, `main.js:386`, `main.js:395`, `main.js:445`. Tab row (`:20`): `main.js:439-458`, `main.js:174-179`. Earlier fold (`:21`): `main.js:403-417`, `main.js:228-233`. None line (`:22`): `main.js:399-401`, `main.js:235`. Action rows (`:23`): `main.js:420-437`, `main.js:236-238`.
- Space colors (`:25`): `main.js:13`, `main.js:33-37`; `herdr.d.ts:344`.
- Status glyphs (`:31-35`): `main.js:340-343`; `herdr.d.ts:344`.
- Opening (`:39-41`): `main.js:124-126`, `main.js:139-141`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`, `main.js:335-338`.
- Keys, filter mode (`:45-50`): `main.js:252-276`. Keys, search mode (`:54-59`): `main.js:129-134`, `main.js:252-263`, `main.js:274`. Clicks (`:61`): `main.js:280-293`, `main.js:453`, `main.js:473-477`, `main.js:490`.
- Search and order (`:65-70`): `main.js:71`, `main.js:81-104`, `main.js:182-234`; space status `herdr.d.ts:147-148`. Git answers (`:71`): `main.js:127`, `main.js:328-331`; `AGENTS.md:12`.
- Built from (`:75-83`): `mod.json` (quoted exactly); `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:75-79`, `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:20-31`, `main.js:69`, `main.js:326-327`; tie rule `main.js:27`; icons `main.js:341`, `main.js:494`; theme colors `main.js:340-516`; key `keys.json`.
- Watch out (`:89-108`): `exec` `on` and its rejection cases `herdr.d.ts:10-14`; no `fetch` or `http` in `main.js`; `workspace-chrome` shipped `~/.config/herdr-app/AGENTS.md:185`; `space.colors` pruning `main.js:21-23`; `space-finder.git` pruning `main.js:326-327`; git failure `main.js:318-327` (a timeout either rejects or returns a non-zero code without "not a git repository"; both return before the write); copy rule `main.js:328`; QuickJS, no DOM, one file, path imports, symlinks, Esc by hand `AGENTS.md:26-32`; `close(cx)` reserved `herdr.d.ts:492`, `main.js:154-157`; `cx.timer.after` `main.js:141`; `stop_propagation()` `main.js:275`; key match `main.js:264-265`, `gpui-kit.d.ts:463-468`; `rows()`/`onKey()` `AGENTS.md:14`; `ctrl-shift-f` find bar `~/.config/herdr-app/AGENTS.md:580`, `terminal` over `global` `:549-550`; row heights `main.js:362`, `main.js:425-427` (new tab 32px plus its 4px margin).
- Done when (`:112-119`): `herdr-app check` `~/.config/herdr-app/AGENTS.md:502`; `main.js:125`, `main.js:353-356`, `main.js:270-272`, `main.js:81-104` (`chk` is a subsequence of `checkout`), `main.js:257-261`, `main.js:493`, `main.js:224`, `main.js:252-256`, `main.js:269`/`main.js:134`.

Cursor-start wording vs `render()` (`main.js:353-356`) and `home()` (`main.js:160-161`): matches. Git-failure wording vs `learn()` (`main.js:315-332`): matches.

Security: no finding. No code changes; no real space, tab, user or host name in the new files.

Compliance: the diff touches exactly the files the plan names; `mods/` and `test/` are unchanged.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.

## Round 7 — 2026-12-03T08:35Z — 7edbebe

No findings.

### Notes for this round

Base: `origin/main` (fetched). Working tree clean at `7edbebe` apart from this file. Both round 6 nits are fixed in `7edbebe`, and each fix matches its source: `RECIPE.md:20` and `RECIPE.md:23` with `main.js:341-342` and `main.js:436` (a 12px-wide cell; only the spinner has size 12; the other glyphs and the `+` use the 13px window text from `main.js:488`); `RECIPE.md:22` with `main.js:401` (`px(14)`, `h(32)`, `dim`).

Checks run: `cmp preview.png images/filter.png` (identical); `git diff --stat origin/main...HEAD -- mods test` (empty); `grep '^# \|^## ' RECIPE.md` (six sections in order, `preview.png` at `RECIPE.md:5`); `grep '^## ' CHANGELOG.md` (`0.2.0 - 2026-12-03`, then `0.1.0 - 2026-12-02`, no `Unreleased`); `keys.json` parses, its key `ctrl-shift-s` is in `README.md:42`; `herdr.dev/mods` in `README.md:28`; `package.json`, `package-lock.json` and its root package all `0.2.0`; no `fetch` or `http` in `main.js`; `npm test` (33 pass, 0 fail) and `npm run lint` pass.

Claim-by-claim source check (plan Proof), on the full `RECIPE.md` at `7edbebe`. Every claim has a backing line:

- Name paragraph (`RECIPE.md:3`): `main.js:5-7`, `main.js:61-67`, `main.js:125`, `main.js:195-202`. Image (`:5`): `preview.png`.
- Frame (`:9`): `mod.json` (window, 640); `main.js:485-488`.
- Title and Esc button with hover (`:11`): `main.js:490`. Chips (`:12`): `main.js:461-478`, `main.js:491`. Search field (`:13`): `main.js:128`, `main.js:493-495`. List, scroll and wheel (`:14`): `main.js:367-375`, `main.js:380`, `main.js:504-515`.
- Space head (`:18`): `main.js:383-397`, `main.js:207`, `main.js:220`, `main.js:42-45`. Worktree head and glyphs (`:19`): `main.js:222-225`, `main.js:386`, `main.js:395`, `main.js:445`. Tab row (`:20`): `main.js:439-458`, `main.js:340-342`, `main.js:174-179`, `main.js:488`. Earlier fold (`:21`): `main.js:403-417`, `main.js:228-233`. None line (`:22`): `main.js:399-401`, `main.js:235`. Action rows (`:23`): `main.js:420-437`, `main.js:236-238`, `main.js:488`.
- Space colors (`:25`): `main.js:13`, `main.js:33-37`; `herdr.d.ts:344`.
- Status glyphs (`:31-35`): `main.js:340-343`; `herdr.d.ts:344`.
- Opening (`:39-41`): `main.js:124-126`, `main.js:139-141`, `main.js:353-356`, `main.js:159-162`, `main.js:114-117`, `main.js:335-338`.
- Keys, filter mode (`:45-50`): `main.js:252-276`. Keys, search mode (`:54-59`): `main.js:129-134`, `main.js:252-263`, `main.js:274`. Clicks (`:61`): `main.js:280-293`, `main.js:453`, `main.js:473-477`, `main.js:490`.
- Search and order (`:65-70`): `main.js:71`, `main.js:81-104`, `main.js:182-234`; space status is the most urgent agent status, `herdr.d.ts:147-148`, so a space with a blocked tab is busy. Git answers (`:71`): `main.js:127`, `main.js:328-331`; `AGENTS.md:12`.
- Built from (`:75-83`): `mod.json` (quoted exactly); `main.js:9-11`; commands `main.js:256`, `main.js:290-292`; programs `main.js:75-79`, `main.js:142-150`, `main.js:299-311`, `main.js:319`; shared keys `main.js:20-31`, `main.js:69`, `main.js:326-327`; tie rule `main.js:27`; icons `main.js:341`, `main.js:494`; theme colors `main.js:340-516`; key `keys.json`.
- Watch out (`:89-108`): `exec` `on` and `timeout` `herdr.d.ts:10-14`; no `fetch` or `http` in `main.js`; `workspace-chrome` shipped `~/.config/herdr-app/AGENTS.md:185`; `space.colors` pruning `main.js:21-23`; `space-finder.git` pruning `main.js:326-327`; git failure `main.js:318-327`; copy rule `main.js:328`; QuickJS, no DOM, one file, path imports, symlinks, Esc by hand `AGENTS.md:26-32`; `close(cx)` reserved `herdr.d.ts:492`, `main.js:154-157`; `cx.timer.after` `main.js:141`; `stop_propagation()` `main.js:275`; key match `main.js:264-265`, `gpui-kit.d.ts:463-468`; `rows()`/`onKey()` `AGENTS.md:14`; `ctrl-shift-f` find bar `~/.config/herdr-app/AGENTS.md:580`, `terminal` over `global` `:549-550`; row heights `main.js:362`, `main.js:425-427`.
- Done when (`:112-119`): `herdr-app check` `~/.config/herdr-app/AGENTS.md:502`; `main.js:125`, `main.js:353-356`, `herdr.d.ts:147-148` (a blocked tab makes its tree busy, so its row is not folded), `main.js:270-272`, `main.js:81-104` (`chk` is a subsequence of `checkout`), `main.js:257-261`, `main.js:493`, `main.js:224`, `main.js:252-256`, `main.js:269`/`main.js:134`.

Cursor-start wording vs `render()` (`main.js:353-356`) and `home()` (`main.js:160-161`): matches. Git-failure wording vs `learn()` (`main.js:315-332`): matches.

Security: no finding. No code changes; no real space, tab, user or host name in the new files.

Compliance: the diff touches exactly the files the plan names; `mods/` and `test/` are unchanged.

Design: not affected, no code changes. No glossary `Avoid:` word misused in `RECIPE.md`.
