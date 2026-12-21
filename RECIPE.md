# Space finder

A keyboard-first window that finds a tab fast. It opens over Herdr, shows every tab under its space, and lets you narrow the list by status (`b` blocked, `d` done, `w` working, `i` idle, `a` all) or by fuzzy search (`/`). It opens on the blocked tabs when any tab needs you, else on the done tabs, else on all tabs. A worktree space shows under the space of its main checkout.

![Space finder](preview.png)

## What you see

A window overlay (`overlay.kind: window`), 640px wide, padding 18px, gap 10px, `popover` background, 13px text. From top to bottom:

- The title row: "Space finder" (15px, semibold, `foreground`) and an "Esc" button on the right (11px, `dim`, 6px by 2px padding, rounded 5). Under the pointer the Esc button gets a `hover` background and `foreground` text.
- The chip row, wrapping, gap 4px: five chips, each `<key> <filter> <count>`, for example `b blocked 2`, in the order `b blocked`, `d done`, `w working`, `i idle`, `a all`. A chip is 11px with padding 8px by 2px, gap 4px, rounded 5. The active chip is semibold in `foreground` on a `hover` background. The others are `dim`. Every chip gets a `hover` background under the pointer.
- The search field: 36px high, horizontal padding 10px, gap 8px, rounded 9, a 1px border, `background` fill. It holds a 15px search icon in `dim` and a text input (12.8px, `foreground`) with the placeholder "/ to search". The border is `accent` in search mode, else `border`.
- The list: at most 320px tall, followed by a 6px margin. It shows only the rows that fit and scrolls to keep the cursor row in view. When the rows overflow, the mouse wheel scrolls the list, and the cursor moves to the nearest row that stays in view.

Rows in the list, in this order:

- A folder header, 29px, when space-folders runs: horizontal padding 10px, 10px above and 3px below, gap 8px, 11px semibold in `dim`. It holds a 14px folder glyph (`mods/workspace-chrome/folder.svg`) in the folder's color (`dim` for a folder without one), then the folder name, or `<name> · <machine>` for a folder on another machine. A folder header shows only when its folder shows two or more rows in its group; with one row, that row's breadcrumb starts with the folder. A tree under a folder header is indented 18px, with its worktree spaces and tab rows. The cursor never rests on a folder header.
- A space head, 29px: horizontal padding 10px, 10px above and 3px below, gap 8px, 11px semibold in `dim`. It holds an 18px avatar, rounded 5, 10.5px bold white text, filled with the space color, then the space name. The avatar shows the name's leading emoji, else its first letter in upper case, else `?`. A head is at half opacity when none of its main checkout's tabs show under the filter (only worktree spaces below it do). A space that shows exactly one tab has no head: see the collapsed row.
- A worktree space head sits under its main checkout's tabs, indented 18px, with a tree glyph before the avatar: `├─` for each worktree space except the last that shows, `└─` for the last. Its tab rows are indented 18px too.
- A tab row, 32px: side margin 4px, horizontal padding 10px, gap 10px, rounded 7. It shows a status glyph in a 12px-wide cell (the spinner is 12px; the other glyphs use the 13px window text), the tab label (truncated, `foreground`, semibold when it is the current tab of the active space), then on the right: "needs you" (11px, `blocked` color) for a blocked tab, "finished" (11px, `done` color) for a done tab, and the agent program names joined with ` · ` (11px, `dim`), followed by two spaces and `+N` when those agents have N live descendant terminals. A program without a name reads `agent`. After the agent names comes the id label (11px, does not shrink, so the tab label truncates first): every terminal id of the tab, in `dim`, joined with ` · `. The ids the query matches are `foreground` instead. A tab's ids are its pane terminals in pane order, then the live sub-agents below them. The cursor row and the row under the pointer have a `hover` background.
- A collapsed row, 32px: the tab row of a space that shows exactly one tab, with the same padding, gap and indent. In place of the lone status glyph it shows, in order: the tree glyph `├─` or `└─` at depth 1, the status glyph, the 18px avatar (filled with the folder color in a colored folder, else the space color; always the row's own space), the breadcrumb (`dim`), a dim `·`, then the tab label and the right-hand items of a tab row. The breadcrumb joins with ` › ` the folder (only when its header dropped: a 14px folder glyph in the folder color, `dim` for none, then the name, with ` · <machine>` on another machine), the main checkout (only when its dim head dropped, which happens when the tree shows one worktree space with one tab and the main checkout shows no tab) and the space. Breadcrumb and tab label share the free width evenly and each truncates at its end. A main checkout with one tab, in a tree whose worktree space shows one tab, is a collapsed row at depth 0 and the worktree space one at depth 1. The cursor can rest on it.
- The earlier fold, 35px, after the busy trees: a 1px top border in `border`, 6px top margin, padding 10px by 6px, 12px `dim`. Its text is `earlier: N quiet space(s) ▾`, with `▴` while open. N counts the spaces with a tab that shows. The cursor row and the row under the pointer turn `foreground` on `hover`.
- The divider, 35px, after the filter group, only when a query is set and the filter is not `all`: the same box as the earlier fold (a 1px top border in `border`, 6px top margin, padding 10px by 6px, 12px `dim`), with the text `in other filters: N`. N counts the tabs below it. Below it, the other-filter group: the matching tabs outside the filter, as space heads, collapsed rows and tab rows. The divider cannot be clicked and the cursor never rests on it.
- A "No blocked tabs", "No done tabs", "No working tabs" or "No idle tabs" line (32px, horizontal padding 14px, `dim`) when the filter shows nothing, "No tabs" for the `all` filter, and "No tabs match" when a query is set and no tab matches. When only the other-filter group has matches, there is no such line: the divider comes first.
- The action rows, two plus one for each connected machine, 32px, rounded 7, gap 8px, `muted` color, side margin 4px, horizontal padding 10px, with a `+` in a 12px-wide cell in front (13px window text): "new tab" (4px extra top margin), "new space", and one "new space on <machine>" for each connected machine. The cursor row and the row under the pointer have a `hover` background.

Space colors: `ansi6` `#22a99a`, `ansi3` `#e3814f`, `ansi4` `#5b8def`, `ansi5` `#8b7cf6`, `ansi2` `#3fae6a`, `ansi1` `#d9649a`. A stored value that is a `#rrggbb` string is used as it is. Another stored name, which another mod can write, is a theme color, for example `ansi9`. The space named `~` uses the `dim` color, unless it is in a colored folder: a folder's color wins, as in the sidebar.

## How it behaves

Status glyphs:

- Working: a 12px spinner, `spin(900)`, in the `working` color.
- Blocked: `●` in the `blocked` color. The row also says "needs you".
- Done: `●` in the `done` color. The row also says "finished".
- Idle: `○` in the `idle` color.
- No status: `·` in `dim`.

Opening:

- The finder opens in filter mode. The filter is blocked when any tab is blocked, else done when any tab is done, else all. The query is empty.
- The cursor starts on the current tab (the active tab of the active space) when that tab shows under the opening filter, else on the first tab row, else on the first row that can be picked (a head, a divider and a "none" line cannot be picked).
- The finder focuses the list at once. After 600 ms it focuses again: the list in filter mode, the search field in search mode.

Keys in filter mode:

- `b` `d` `w` `i` `a` set the filter and put the cursor on the first tab row.
- `/` enters search mode and focuses the search field.
- Up and Down move the cursor and wrap around at both ends. They work in both modes.
- Enter goes to the cursor row. On a row that an id match found, it selects the tab, then focuses the matched terminal.
- Esc closes the finder.
- ctrl-d closes the tab under the cursor and the finder. It works only on a tab row; on any other row it passes through unhandled. Every other ctrl key passes through unhandled, to Herdr's own bindings. With the alt or platform modifier, the filter letters, `/` and Enter pass through unhandled; Esc, Up and Down still work.

Keys in search mode:

- Every character types into the query, so `b` and `d` are letters here.
- ctrl-d closes the tab under the cursor and the finder, as in filter mode. Every other ctrl key passes through unhandled, to the search field and to Herdr's own bindings.
- Up and Down move the cursor, as in filter mode.
- Enter goes to the cursor row.
- Esc returns to filter mode and keeps the query. A second Esc closes the finder.
- Each change to the query puts the cursor on the first tab row.

Clicks: a tab row goes to its tab, and to the matched terminal when an id match found the row. A chip sets the filter and puts the cursor on the first tab row. The earlier row opens or closes the fold and keeps the cursor on it. "new tab" opens a tab. "new space" opens a space, "new space on <machine>" one on that machine. The Esc button closes the finder. Going to a row closes the finder first.

Search and order:

- The query is a fuzzy, case-insensitive subsequence match over the space name, the tab label, the tab name only when someone named the tab (so an unnamed tab is not found by its position) and the agent program names. A consecutive match and a match at a word start (at the start of the text, or after whitespace, `-`, `_`, `.`, `/` or `:`) score higher, and a gap costs points.
- Id match: a query whose part after any `machine/` is `t`, a digit, then letters and digits (`t117`, `t11`, `vps/t5`) also matches terminal ids. It matches when it is a prefix of a terminal id, compared case-insensitively. A query without `/` also matches the part of a remote id after its `/`, so `t51` finds `vps/t51`. An exact id ranks above a prefix, and both rank above every fuzzy match in the same group. Ids never join the fuzzy text. A tree still ranks as one unit. An id match follows the same filter rules as a fuzzy match, so it can show below the divider.
- The best matched terminal is the exact one before a prefix one, then a pane terminal before a sub-agent, then in pane order. A sub-agent has no pane, so Enter focuses the nearest ancestor that has one.
- A chip count counts the tabs that match the query without weak matches, before the filter. A tab without a status counts only under `all`.
- Without a query, trees with an agent status (busy) come first, blocked trees before the others, then in the order of the spaces. Trees without any agent status fold under the earlier row, and open when you pick that row.
- With a query, there is no fold. Every tab that matches shows, except a weak match: a tab with no terminal id match whose fuzzy score is under half the best fuzzy score of the query, counted over both groups. Exactly half stays. A one-letter query hides nothing. The filter group (matches under the filter) comes first; with a filter other than `all`, the other-filter group (matches outside it) follows below the divider. Each group builds its own trees, so a space with matches in both shows in both, as a collapsed row when a group holds one match. In each group, trees go by their best score, then blocked first, then in the order of the spaces. Tabs inside a space go by score. A tree counts as blocked when one of its spaces has a blocked tab, in either group.
- Worktree nesting: a worktree space shows under the first main checkout of the same machine and repository, but only when git has answered for both. Otherwise it shows flat, as its own space. Spaces on another machine nest only under main checkouts on that machine.
- A tree is a main checkout and its worktree spaces. It ranks as one unit within a group.
- Folders: the finder reads shared `space-folders` (per machine, `""` for this computer: `list` of `{ id, name, color, match }` and `of`, local space id to folder id) once at open and never again. A space goes in the folder `of` names (`""` and an unknown id mean none), else in the folder whose `match` rules reach deepest into the space's place. A worktree space follows its main checkout. A folder never merges with a folder of another machine, even with the same id. The sidebar's fold is ignored: a folded folder's tabs show. Without that shared key nothing changes.
- Folder layout: inside each group (filter group, earlier fold, other-filter group) each folder header shows above its trees when the folder shows two or more rows. The order is this computer first, then each other machine by name; per machine its folders in list order, then its trees in no folder, without a header. Without a query, a folder (or a machine's trees in no folder) with a blocked tree comes first. With a query, they go by their best tree score, sidebar order on a tie. A folder with no tab in a group shows no header there.
- The folder name comes first in each tab's fuzzy text, so `work` finds the Work folder's tabs and `work car` finds caren's. A space in a colored folder shows the folder's color on its avatar, as a space head or as a collapsed row.
- A git answer shown while the finder is open never changes, so the cursor never points at a moved row. A changed answer shows the next time the finder opens; a first answer for a place with no entry shows at once.

## Built from

- One file, `mods/space-finder/main.js`, and `mods/space-finder/mod.json`: `{ "place": "none", "title": "Space finder", "cloned_from": { "name": "picker", "version": "0.1.15" }, "overlay": { "kind": "window", "width": 640 } }`.
- Imports: `View`, `div`, `svg` from `gpui-kit`; `v_flex`, `h_flex`, `InputState`, `Input` from `gpui-base`; `agents`, `spaces`, `terminals` (`address`, `parent`, `state`: the sub-agent walk), `panes` (`pane`, `terminal`, `tab`, `program`, `title`), `exec`, `run`, `hc`, `theme`, `settings`, `props`, `closeOverlay`, `shared`, `setShared` from `herdr`. It imports nothing else.
- Commands it runs with `run`: `tab.select` with `{ id }`, `pane.focus` with `{ pane }` (the pane id, never the terminal: a terminal id prefers the first visible layout block, which may sit in another tab), `tab.close` with `{ id }`, `tab.new`, and `space.new` with `{ machine }` (an empty string for this computer).
- Programs it runs, with `exec`: `git rev-parse --path-format=absolute --show-toplevel --git-common-dir`, once for each distinct place (the machine plus the working folder of the first pane in the space that has one, else the space's folder), in that folder, on that machine, with a 5000 ms timeout. There is one queue for each machine and one call at a time in a queue. With `hc`: `hc machine ls --json`, to list the connected machines that are not temporary.
- Shared key read: `space-folders`, written by the space-folders mod and never written here. Folder rules are copied from jankeesvw/herdr-space-folders (`folders.js`, MIT).
- Shared keys: `space.colors` (space id to a color name or `#rrggbb`; other mods read it too) and `space-finder.git` (the git answers, by place).
- Space colors: a space with no stored color gets the color of `ansi6`, `ansi3`, `ansi4`, `ansi5`, `ansi2`, `ansi1` that the fewest spaces use (the first in that order on a tie), once, and the finder stores it. The `~` space gets none.
- Art: the shipped icons `mods/workspace-chrome/spinner.svg`, `mods/workspace-chrome/search.svg` and `mods/workspace-chrome/folder.svg`. The finder draws nothing else.
- Theme colors: `popover`, `background`, `foreground`, `hover`, `border`, `accent`, `dim`, `muted`, `working`, `blocked`, `done`, `idle`.
- Tab label: the text the tab bar shows, copied from Herdr's tabs mod (`~/.config/herdr-app/mods/tabs/main.js`, `label()`). A tab someone named shows its name; an unnamed tab shows the program name of its lead pane (the first agent pane, else the first pane), else `Terminal`. An agent's telling live title replaces it for an unnamed tab or a tab named after its program. A title is not telling when it is a path, holds `@`, or equals the terminal id, the program name or the program key.
- Key: `keys.json` binds `ctrl-shift-s` to `mod.open:space-finder` in `global`.

## Watch out

What the mod runs and reads, which you should tell the person before adding it:

- It runs `git rev-parse --path-format=absolute --show-toplevel --git-common-dir` through `exec`, in each space's working folder, on each machine. On another machine the call goes through Herdr's machine connection. Git reads that repository's metadata. The call has a 5-second timeout.
- It runs `hc machine ls --json`.
- It loads two icons from the shipped `workspace-chrome` mod: `mods/workspace-chrome/spinner.svg` and `mods/workspace-chrome/search.svg`. It assumes that mod is installed.
- It reads and writes the shared keys `space.colors` and `space-finder.git`. It removes the `space.colors` entries of spaces that no longer exist, and other mods read that key. Each write to `space-finder.git` keeps only the answers for current places.
- It reads the shared key `space-folders` once at open and never writes it.
- It loads `mods/workspace-chrome/folder.svg` for the folder header glyph.
- A remote machine that the sidebar files under a folder on this computer (space-folders' `machineFolder`, for example `vm-*` under Homelab) shows in the finder under its own machine's folders, or loose, in its own color. This is a known gap.
- It makes no HTTP request of its own.

What a fresh build gets wrong:

- A place that git answers "not a git repository" for gets a cached negative answer (`null`), and its space shows flat. A rejected call, a timeout or any other failure writes nothing and changes nothing. The 5-second timeout keeps a sleeping machine from stalling the finder.
- A git answer is copied into the open finder only for a place that has no entry yet.
- The runtime is QuickJS: no Node APIs, no `setTimeout` (use `cx.timer.after`). Avoid newer built-ins such as `Object.groupBy`. A mod has no DOM.
- The mod must stay one file. Herdr refuses a path import (`./`, `../`, `/`) from a linked mod folder.
- `herdr.d.ts` reserves `close(cx)` on a view, so the method that closes the overlay is named `leave()` and calls `closeOverlay(props().overlay)`.
- Esc in search mode must not close the window. The finder handles it and calls `stop_propagation()`. Test this by hand in Herdr.
- A plain letter changes the filter only in filter mode. In search mode every character goes to the query.
- The filter letters and `/` match the typed character in lower case (`e.key_char ?? e.key`), not the printed key. So `B` sets the filter too, and `/` works on a layout where the printed key is not `/`, such as Dvorak, and on one where `/` takes shift, such as German QWERTZ.
- `rows()` is the one function that builds rows, and `onKey()` is the one that handles keys.
- Herdr does not watch a symlinked mod folder. After a change, restart Herdr or relink the folder.
- `ctrl-shift-f` is a poor key here: on Linux and Windows Herdr binds it to `terminal.search`, and a `terminal` binding wins over `global`. `ctrl-shift-s` is free in Herdr's guide and in the macOS app's default keys. The Linux and Windows default keymaps were not checked.
- Row heights are fixed (head 29px, folder header 29px, tab 32px, earlier 35px, divider 35px, new tab 36px with its margin, the other rows 32px). The scroll position is computed from them.

## Done when

- `herdr-app check mods/space-finder` reports no error.
- After you merge `keys.json` and restart Herdr, `ctrl-shift-s` in a focused terminal opens the finder.
- With a blocked tab, the finder opens on the blocked filter with the cursor on a tab row. With no blocked tab and a done tab, it opens on `done`, with the cursor on the current tab when it is done, else on the first done tab. With neither, it opens on `all`.
- Each of `b`, `d`, `w`, `i` and `a` changes the list and the active chip.
- `/` starts a search. Typing letters such as `chk` finds a tab named `checkout`. Esc keeps the query, the search field border turns back to `border`, and `b d w i a` set the filter again. A second Esc closes the finder.
- With the blocked filter and a query that also matches tabs of other statuses, those tabs show below an `in other filters: N` divider, and Down skips the divider.
- With a query such as `space`, tabs that match only by scattered letters (a folder name and an agent name) are hidden when a much stronger match exists.
- A worktree space shows under its main checkout with `└─` once git has answered for both.
- ctrl-d closes the tab under the cursor.
- Enter goes to the tab under the cursor.
- Every tab row reads as its tab in the tab bar: an unnamed Claude Code tab shows its live title, an unnamed shell tab shows `zsh`, and a named tab shows its name.
- Typing `t117` (a terminal id that exists) puts its tab first and Enter puts the keyboard in that terminal. Every tab row lists its terminal ids.
