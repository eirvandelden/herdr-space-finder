# Plan: Finder rows show the tab bar's label

Author: Etienne van Delden de la Haije. Status: accepted (2026-12-17). Type: bugfix. Delivery: autonomous. Codex: no.

## Problem

The space finder names a tab differently from the tab bar. With filter `all`, many tab rows read `1`, `2`, `3`, while the tab bar shows `Claude Code` or an agent's live title such as `Herdr-space-folders support` for the same tabs. Etienne cannot recognise a tab in the finder by the text he sees in the tab bar, and a query for that text does not find it.

Cause: `mods/space-finder/main.js` renders `r.ctx.name` in the tab row (`render()`, line 576) and puts `ctx.name` in the fuzzy text (`matches()`, line 281). `TabInfo.name` is "its name, or its position ("2") when nobody named it" (`~/.config/herdr-app/herdr.d.ts`). The shipped tabs mod (`~/.config/herdr-app/mods/tabs/main.js`, lines 14-28 and 105) shows something else: a named tab keeps its name; an unnamed tab shows its lead pane's program name, else `Terminal`; and an agent's telling live title wins for an unnamed tab or a tab named after its program.

## Proposed outcome

Every tab row in the finder shows the same text as the tab bar for that tab. A query finds a tab by that text.

## Affected users and systems

- Etienne, and anyone who installs the mod by clone and symlink.
- `mods/space-finder/main.js`: `matches()` and the tab row in `render()`.
- herdr host API, read only: `panes()` (`tab`, `program`, `title`, `terminal`), already read once per `matches()`.

## Constraints

- `main.js` stays one file and imports only `herdr`, `gpui-kit`, `gpui-base` (`test/single_file.test.js`). Testable logic is exported from it.
- QuickJS runtime: no Node APIs, no newer built-ins. Unicode property escapes (`\p{L}`) are safe: `main.js` already uses them in `EMOJI`, and the shipped tabs mod uses the same regexes.
- Code copied from the shipped tabs mod keeps Herdr's Apache-2.0 license (`LICENSE-APACHE`); a comment names its source.
- `matches()` already reads `panes()` once; it reuses that read and adds no host call per row.
- `rows()` stays the only row-building function.
- Permissions: none needed. No new dependency, system tool, migration or deploy file.

## In scope

- A tab label for every tab row, computed with the tabs mod's rules, on the lead pane the tabs mod picks.
- The fuzzy text uses the tab label instead of the raw tab name. It keeps the tab name too when someone named the tab.
- Test helpers that can build an unnamed tab and a tab whose lead pane runs a program with a title.
- Docs: the header comment of `main.js`, `RECIPE.md`, `CHANGELOG.md` and `package.json` (release 0.4.1).

## Out of scope

- Any change to the shipped tabs mod or the shipped picker.
- Program icons in the finder row (the tab bar draws one; the finder does not).
- The `Z` suffix the tab bar adds to a zoomed tab.
- The agent program names on the right of the row (`who`): they stay as they are.
- Space names in head rows: they already match the spaces mod.
- Renaming a tab from the finder.

## Acceptance criteria

- An unnamed second tab whose lead pane runs Claude Code with the title `✳ Herdr-space-folders support` shows `Herdr-space-folders support`, not `2`.
- An unnamed tab whose lead pane runs zsh shows `zsh`; an unnamed tab with no pane shows `Terminal`.
- A tab Etienne named `notes` shows `notes`, also when its agent sets a live title.
- A tab named `Claude Code`, after its program, shows its agent's telling title `Fix the build`.
- In search mode, typing `space-folders` finds the unnamed tab whose label is `Herdr-space-folders support`.
- In search mode, typing `2` does not find an unnamed second tab by its position.
- In search mode, typing `claude` still finds the tab named `Claude Code` whose row shows `Fix the build`, also when no agent of that tab reports a status yet.
- A row whose label falls back to `Claude Code` still lists `Claude Code` on its right, as the agent program name.

## Decisions

- Delivery autonomous, without Codex — Etienne's answer to the delivery-mode question.
- Slug `finder-tab-labels`, no GitHub issue — Etienne chose the slug.
- The finder row shows the same text as the tab bar — Etienne's request: "It should show the same as the tab name shows."
- Showing `ctx.name` raw is rejected — that is the bug.
- Search matches the tab label, plus the tab name only when someone named the tab, so `2` no longer finds an unnamed second tab — Etienne confirmed Claude's default: a position is not what the tab bar shows.
- A row whose label falls back to the program name shows that name twice, as the label and in the agent names on the right — Etienne confirmed Claude's default: the row matches the tab bar exactly.
- Add the glossary term Tab label to `GLOSSARY.md` at acceptance — Etienne confirmed: the new code and docs use it.

## Open questions

None.

## Design

### Domain terms

- **Tab label** (proposed glossary term) — the text the tab bar shows for a tab: its given name, else its lead pane's program name, else `Terminal`; an agent's telling live title replaces it when the tab is unnamed or named after its program. Avoid: tab name (that is `TabInfo.name`), title.
- **Lead pane** (plain word in code) — the first pane of a tab whose program is an agent, else the first pane of the tab.
- Existing terms: query, search mode, filter, filter group, terminal id.

### Diagrams

Before:

```mermaid
classDiagram
  class SpaceFinder {
    matches(q) found, counts
    rows() Row[]
    render()
  }
  class Match {
    ctx: TabInfo
    mine: AgentInfo[]
  }
  SpaceFinder --> Match : builds, fuzzy text uses ctx.name
  SpaceFinder --> herdr : reads panes() once per matches()
  note for SpaceFinder "render() shows r.ctx.name"
```

After:

```mermaid
classDiagram
  class SpaceFinder {
    matches(q) found, counts
    rows() Row[]
    render()
  }
  class Match {
    ctx: TabInfo
    label: string
  }
  class functions {
    leadsByTab(panes) Map
    tabLabel(tab, lead) string
  }
  SpaceFinder --> functions : leadsByTab once per matches(), tabLabel once per tab
  SpaceFinder --> Match : builds, fuzzy text uses label
  note for SpaceFinder "render() shows r.label"
```

### Signatures

```js
/** Each tab's lead pane: its first pane whose program is an agent, else its first pane. One pass in pane order.
 *  @param {PaneInfo[]} panes @returns {Map<string, PaneInfo>} keyed by tab id; a tab with no pane has no entry */
export function leadsByTab(panes) {}

/** The tab bar's label for a tab. Body copied unchanged from `label()` in Herdr's tabs mod.
 *  @param {TabInfo} tab @param {PaneInfo|undefined} lead @returns {string} */
export function tabLabel(tab, lead) {}
```

- `clean(s)` is copied unchanged from the tabs mod and stays private; tests reach it through `tabLabel`.
- The `Match` typedef and the `"ctx"` Row typedef gain `label: string`. `rows()` already spreads a Match into its row, so `rows()` does not change.
- `matches(q)`: after `const ps = panes()`, `const leads = leadsByTab(ps)`. Per tab, `const label = tabLabel(ctx, leads.get(ctx.id))`, once. The fuzzy text becomes `[w.name, label, ...(ctx.named ? [ctx.name] : []), ...mine.map((a) => a.program?.name ?? "")].join(" ")`. The Match carries `label`.
- `render()`: the tab row shows `r.label` instead of `r.ctx.name`. The `who` text does not change.

Not checked: JavaScript mod, JSDoc types only (no Steep, no RBS).

### Complexity

- `leadsByTab`: O(P) once per `matches()`, P the number of panes. The tabs mod pays O(P) per tab with `panes().find`; the Map avoids O(T·P).
- `tabLabel`: O(title length) per tab, map lookup O(1).
- No new host read: `panes()` is still read once per `matches()`.

### Invariants

- A tab row and the search use one string: `matches()` computes the label once and `render()` reads only `r.label`. Proved by the acceptance tests that search by a label and read the same row.
- An unnamed tab's position never enters the fuzzy text, enforced by the `ctx.named` guard in `matches()`.
- The lead pane is the first agent pane of the tab, else its first pane, enforced by `leadsByTab`.
- `clean` and `tabLabel` stay a copy of the tabs mod's `clean` and `label`: only `export`, the function name and the comments differ. Enforced at review by a `diff` against `~/.config/herdr-app/mods/tabs/main.js` lines 14-28. No CI test can do this, because CI has no herdr-app.

### Alternatives

1. **Map of lead panes plus a copied label function** (chosen): `leadsByTab(panes)` and `tabLabel(tab, lead)`, both exported and unit-tested. The label body stays diff-able against the tabs mod; the lead lookup is O(P) once per `matches()`.
2. **Smallest diff**: paste `label` and `clean` verbatim under the name `label`, and find the lead with two `ps.find` calls per tab, as the tabs mod does. Rejected: O(T·P) per `rows()` call, which runs several times per keystroke, and the lead rule can only be tested through the whole finder. The module function `label` would also be shadowed by the local `const label` in `render()`.
3. **Read the label from the tabs mod at runtime** (a shared key or an import). Rejected: the single-file rule forbids an import from another mod folder, and the tabs mod publishes no shared key for labels.

## Design decisions

- Fuzzy text: the label, plus the tab name only when `named`. The clause matters only when the tab is named after an agent program that reports no status yet, so `agents()` holds no program name for it (Claude's default from the brainstorm's open question; Etienne confirmed it, see `## Decisions`). Effect: `2` no longer finds an unnamed tab, and a tab named after its program still matches its name while it shows a live title.
- Duplication: when the label falls back to the program name, the row shows that name twice, once as the label and once in `who` (Claude's default from the brainstorm's open question; Etienne confirmed it, see `## Decisions`). The row then matches the tab bar exactly.
- The function is named `tabLabel`, not `label`, so the local `const label` in `render()` does not shadow it, and the name reads as the domain term.
- The label is live: it follows title changes while the finder is open, like statuses do today. The git-answer snapshot rule does not apply to labels.
- The test helper `tabNames()` and `shape()` read `r.label`, so the tests read what Etienne sees. Existing fixtures are named and their panes run no program, so their labels equal their names and no existing assertion changes.
- Version: release 0.4.1 in `CHANGELOG.md` (`### Fixed`) and `package.json`, in this branch, as earlier releases were.

## Integration points

- herdr host API, read: `panes()` fields `tab`, `program` (`name`, `key`, `agent`), `title`, `terminal`. A mod pane carries no `program`; the label then falls back as in the tab bar.
- The shipped tabs mod, `~/.config/herdr-app/mods/tabs/main.js` lines 14-28 and 105: the source of the copied rules. A herdr-app update can change it; the finder then drifts until someone copies the change.
- Test stubs: `test/stubs/herdr.js` serves `fixture.panes` as given; no stub change.

## Files that change

- `mods/space-finder/main.js` — `clean`, `tabLabel`, `leadsByTab` with a source and license comment; `Match` and `"ctx"` Row typedefs gain `label`; `matches()` computes the label and uses it in the fuzzy text; `render()` shows `r.label`; the `score` JSDoc says "tab label"; the header comment adds "tab labels as the tab bar shows them".
- `test/helpers.js` — `addSpace` tab options gain `named` (default `true`) and `lead: { program, title }`.
  - `named: false` sets `name` to the position, `String(i + 1)`, and ignores the given name, as the host does; `named` is `false` on the tab.
  - `lead` for tab 1 sets `pane: "<tab id>-p"`, `program` and `title` on the space's first pane; for another tab it pushes a pane `{ pane: "<tab id>-p", tab, cwd, program, title }` after the first pane, so `place()` does not change. Both shapes carry the same `pane` id as the tab's AgentInfo entries.
  - When `lead` is given, that tab's AgentInfo entries take `lead.program` and `lead.title`, so `who` and the label read the same program.
  - `tabNames()` and `shape()` read `r.label`.
- `test/tab_label.test.js` — new, unit tests of `tabLabel`.
- `test/leads_by_tab.test.js` — new, unit tests of `leadsByTab`.
- `test/space_finder.test.js` — the acceptance tests below.
- `RECIPE.md` — "What you see": the tab row shows the tab label, with its rule; "How it behaves": the fuzzy text holds the tab label, and the tab name only when someone named the tab; "Built from": `panes` also reads `program` and `title`, and the copied tabs-mod rule; "Done when": rows show the tab bar's text.
- `CHANGELOG.md`, `package.json` — 0.4.1, Fixed: tab rows show the tab bar's label instead of a position.

## Order of work

1. Add the `named` and `lead` options to `addSpace` in `test/helpers.js`. Leave `tabNames()` and `shape()` on `r.ctx.name` for now. Run `npm test` to prove the suite stays green.
2. Write the regression tests that the fix changes, run them against the unchanged code and watch each fail: `an unnamed agent tab shows its live title, not its position` (row data and `renderTexts()`), `an unnamed tab shows its program, else Terminal`, `a tab named after its program shows the live title`, `search finds an unnamed tab by its label`, `search does not match an unnamed tab by its position`, `search still matches a given name under a live title` (fails on its row-text assertion), and `a program-name label keeps the agent names on the right` (fails on its label assertion).
3. Write the `tabLabel` unit tests, then copy `clean` and `label` as `tabLabel` with the source comment.
4. Write the `leadsByTab` unit tests, then `leadsByTab`.
5. Use both in `matches()`; show `r.label` in `render()`; switch `tabNames()` and `shape()` to `r.label`. The regression tests pass and the suite stays green.
6. Add `a tab someone named keeps its name under a live title`, which passes before and after the fix: it guards behaviour the fix must keep.
7. Docs: header comment, `RECIPE.md`, `CHANGELOG.md`, `package.json`.
8. `npm test`, `npm run lint`, `herdr-app check mods/space-finder`; then the manual check in herdr-app.

## Risks

- The copy drifts when a herdr-app update changes the tabs mod's `label`. Mitigation: the source comment names the file and lines, and the review diffs the copy against it. Accepted, because the single-file rule forbids a shared import.
- With a query, an agent's title change re-ranks rows while the finder is open, so the row under the cursor can move. Statuses already change live in the same way; accepted.
- A live title can be long; the row's label truncates first, as the tab name does today, and the id label does not shrink.
- Rejected: showing `ctx.name` raw (the bug); the smallest-diff copy with per-tab `find` (O(T·P), untestable lead rule); reading labels from the tabs mod at runtime (not possible in one file).

## Proof

- Unnamed second tab, lead pane Claude Code with title `✳ Herdr-space-folders support`, shows `Herdr-space-folders support` and not `2`, in the row data and in `renderTexts()` → `test/space_finder.test.js` `an unnamed agent tab shows its live title, not its position`
- Unnamed zsh tab shows `zsh`; unnamed tab with no pane shows `Terminal` → `test/space_finder.test.js` `an unnamed tab shows its program, else Terminal`
- Tab named `notes` shows `notes` under a live title → `test/space_finder.test.js` `a tab someone named keeps its name under a live title`
- Tab named `Claude Code` shows the telling title `Fix the build` → `test/space_finder.test.js` `a tab named after its program shows the live title`
- Typing `space-folders` finds the tab labelled `Herdr-space-folders support` → `test/space_finder.test.js` `search finds an unnamed tab by its label`
- Typing `2` does not find an unnamed second tab → `test/space_finder.test.js` `search does not match an unnamed tab by its position`
- Typing `claude` finds the tab named `Claude Code` whose row shows `Fix the build` → `test/space_finder.test.js` `search still matches a given name under a live title` (the tab has no status and no agents, so no AgentInfo holds `Claude Code`; only the `ctx.named` clause puts it in the fuzzy text)
- A label `Claude Code` still lists `Claude Code` on the right (the test asserts the label and the `who` text, both `Claude Code`) → `test/space_finder.test.js` `a program-name label keeps the agent names on the right`
- Invariant: the lead pane is the first agent pane, else the first pane, enforced by `leadsByTab` → `test/leads_by_tab.test.js` `picks the agent pane over an earlier shell pane`
- Invariant: the row and the search use one string, enforced by `matches()` setting `label` once and `render()` reading only `r.label` → `test/space_finder.test.js` `an unnamed agent tab shows its live title, not its position` (asserts the rendered text) and `search finds an unnamed tab by its label`
- Invariant: an unnamed tab's position never enters the fuzzy text, enforced in `matches()` → `test/space_finder.test.js` `search does not match an unnamed tab by its position`
- Invariant: `tabLabel` and `clean` are a copy of the tabs mod → check: `diff` the block in `main.js` against `~/.config/herdr-app/mods/tabs/main.js` lines 14-28; only `export`, the function name and the comments differ.
- The finder shows what the tab bar shows → check: in herdr-app, open the finder with filter `a` next to a space with an unnamed shell tab, an unnamed Claude Code tab with a live title and a named tab; each row reads as its tab in the tab bar.
- The mod loads → check: `herdr-app check mods/space-finder`.

Per changed file, the unit tests expected:

- `test/tab_label.test.js`: `a named tab shows its name`, `an unnamed tab with no lead shows Terminal`, `an unnamed tab shows its lead program name`, `an unnamed agent tab shows its telling title without the status glyph`, `a tab named after its program follows the telling title`, `a given name stays under a telling title`, `a path title keeps the base`, `a title equal to the terminal id, the program name or the program key keeps the base`, `a title holding @ keeps the base`, `a mod pane lead without a program shows Terminal`.
- `test/leads_by_tab.test.js`: `picks the agent pane over an earlier shell pane`, `falls back to the first pane of the tab`, `a tab with no pane has no entry`, `keeps tabs apart`.

Test setup: the herdr stub's `fixture.panes` and `fixture.agents`; `addSpace` gains the per-tab `named` and `lead: { program, title }` options, where `program` has the `Program` shape `{ key, name, agent, shell }`. Row text is read from `r.label` and from `renderTexts()`.

---
Domain skills applied: software-design, glossary, diagrams, object-oriented-design.

## Critique

### Round 1 (Claude)

- The tests never prove that `render()` shows the label, because the helpers read row data → fixed (the regression test also asserts the rendered text from `renderTexts`; a new Invariant line names it)
- The helper's `named: false` does not say what `name` becomes, so the position test could pass before the fix → fixed (`named: false` sets `name` to the position as a string, as the host does)
- The `claude` search test passes with or without the `ctx.named` clause, because the helper's AgentInfo already holds `claude` → fixed (the test fixture has no status and no agents; the Design decision states when the clause matters)
- The `who` test cannot show `Claude Code`, because AgentInfo takes its program from the key → fixed (a given `lead` sets that tab's AgentInfo `program` and `title`; the test asserts the label and the `who` text)
- Step 6 adds tests after the fix, so they are never seen red → fixed (step 2 writes every test the fix changes and runs it red; step 6 keeps only the guard test that passes before and after)
- The proposed term "Tab label" is in no file change → dismissed: the plan skill writes agreed glossary terms at acceptance, in their own commit, once Etienne agrees the term; the previous term **Terminal id** did not change the term list in `CLAUDE.md` either
- The diff invariant leaves out the `export` keyword → fixed (invariant and check say only `export`, the function name and the comments differ)
- The tab-1 lead pane has no `pane` id, unlike other tabs → fixed (the helper gives it `pane: "<tab id>-p"`, the id the AgentInfo entries use)
- The path-title criterion is proved only at unit level → fixed (it left the acceptance criteria; the `tabLabel` unit test `a path title keeps the base` covers the copied rule)
