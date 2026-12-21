# Herdr Space Finder

Find the tab that needs you, from the keyboard. A mod for the [Herdr](https://herdr.dev) desktop app.

![The space finder: filter by status, search, go](images/space-finder.gif)

- **Status filters.** `b` blocked, `d` done, `w` working, `i` idle, `a` all. Each chip shows how many tabs it holds. The finder opens on blocked when a tab needs you, else on done when a tab has finished, else on all.
- **Fuzzy search.** `/` starts a search: `chk` finds `checkout`. Every tab that matches shows, except a weak match (a fuzzy score under half the best; a terminal id match is never weak): those under the filter first, the rest below an `in other filters: N` divider. Esc keeps the query, and a filter key picks which matches come first.
- **Terminal ids.** Type `t117`, or the start of it, such as `t11`: the tab that holds that terminal comes first, and Enter lands in that terminal. A machine prefix works too (`vps/t51`). Every tab row lists its terminal ids, and the ids your query matches show bright.
- **Folders.** When the space-folders mod runs, trees show under its folder headers (a folder with one row has none), in the sidebar's order, in the folder's color. `work` finds every tab in the Work folder. Without space-folders nothing changes.
- **One tab, one row.** A space that shows one tab takes one row: its avatar, a breadcrumb such as `MySetup › Dotfiles › semicolon-space-key`, then the tab label. A space with two or more tabs keeps its head.
- **Worktrees under their repo.** A worktree space sits under its main checkout's space, also on a connected machine.

| Blocked first | Search, with a worktree nested |
| --- | --- |
| ![The finder on the blocked filter](images/filter.png) | ![The finder searching for chk](images/search.png) |

## Keys

| Key | Filter mode | Search mode |
| --- | --- | --- |
| `b` `d` `w` `i` `a` | set the filter | type |
| `/` | search | type `/` |
| Up / Down | move | move |
| Enter | go to the tab, or the matched terminal | go to the tab, or the matched terminal |
| ctrl-d | close the tab | close the tab |
| Esc | close the finder | back to filter mode, query kept |

## Install

The mod is on [herdr.dev/mods](https://herdr.dev/mods), and an agent can build it from `RECIPE.md`. To install it by hand:

Clone the repository and link the mod into Herdr's home:

```sh
git clone https://github.com/eirvandelden/herdr-space-finder.git ~/Developer/herdr-space-finder
ln -s ~/Developer/herdr-space-finder/mods/space-finder ~/.config/herdr-app/mods/space-finder
```

Bind a key in `~/.config/herdr-app/keys.json`:

```json
{
  "global": {
    "ctrl-shift-s": "mod.open:space-finder"
  }
}
```

Herdr does not watch a symlinked mod folder. After a `git pull`, restart Herdr.

## Logs

The finder writes errors and warnings to `space-finder.log` in the herdr-app folder (`~/.config/herdr-app`). The file keeps the last 200 lines. It can hold folder paths and machine names, so check it before you share it.

## Development

`npm ci`, `npm test`, `npm run lint` and `herdr-app check mods/space-finder`. See `AGENTS.md` for the domain and the gotchas.

## License

MIT, see `LICENSE`. The code cloned from Herdr's picker keeps Herdr's Apache-2.0 license, see `LICENSE-APACHE`.
