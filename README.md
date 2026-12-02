# Herdr Space Finder

A mod for the [Herdr](https://herdr.dev) desktop app that finds a tab fast, from the keyboard.

- **Opens in filter mode.** With a blocked tab it opens on the blocked filter, so the tabs that need you come first. Otherwise it opens on all tabs, with the cursor on the tab you are in.
- **Filter chips with counts.** `b blocked 2`, `d done`, `w working`, `i idle`, `a all`. A chip shows how many tabs its key would show.
- **Fuzzy search.** `/` starts a search. `sfm` finds the tab `main` in the space `space-finder`; a tab named `sfm` ranks above it. Esc leaves the search and keeps the query, so a status filter narrows it further.
- **Tabs under their space.** A worktree space nests under its main checkout's space, also on a connected machine. A main checkout without matching tabs shows dimmed above a matching worktree.
- **Quiet spaces fold** under "earlier". Rows for a new tab and a new space come last.

## Keys

| Key | Filter mode | Search mode |
| --- | --- | --- |
| `b` `d` `w` `i` `a` | set the filter | type into the query |
| `/` | start a search | type `/` |
| Up / Down | move the cursor | move the cursor |
| Enter | go to the tab | go to the tab |
| ctrl-d | close the selected tab | close the selected tab |
| Esc | close the finder | back to filter mode, query kept |

## Install

Clone this repository and link the mod into Herdr's home:

```sh
git clone https://github.com/eirvandelden/herdr-space-finder.git ~/Developer/herdr-space-finder
ln -s ~/Developer/herdr-space-finder/mods/space-finder ~/.config/herdr-app/mods/space-finder
```

Bind a key in `~/.config/herdr-app/keys.json`:

```json
{
  "global": {
    "ctrl-shift-f": "mod.open:space-finder"
  }
}
```

Herdr does not notice changes inside a symlinked mod folder, so after a `git pull` restart Herdr or make the link again.

## Development

```sh
npm ci
npm test
npm run lint
herdr-app check mods/space-finder
```

The tests run on node's built-in runner. A resolve hook maps the host modules `herdr`, `gpui-kit` and `gpui-base` to stubs in `test/stubs/`. See `AGENTS.md` for the domain and gotchas.

## License

MIT for this mod, see `LICENSE`. The code cloned from Herdr's picker keeps Herdr's Apache-2.0 license, see `LICENSE-APACHE`.
