// Space finder: go to a tab by status filter or fuzzy search. Cloned from Herdr's picker mod
// (Apache-2.0, see LICENSE-APACHE); this copy is changed: modal keys, filter chips, fuzzy
// search, worktree spaces nested under their main checkout, terminal ids, the folders of the
// space-folders mod (headers, folder names in search, folder colors; read once at open), and tab
// labels as the tab bar shows them, and a space that shows one tab as one collapsed row.
//
// Opens in filter mode: b blocked, d done, w working, i idle, a all. "/" starts a search:
// a match shows unless it is weak (see strong()), those outside the filter below a divider.
// Esc leaves it (the query stays), a second Esc closes. Up/Down and Enter go, ctrl+d closes
// a tab. Last rows: new work (a tab here, a space on this computer or on each machine). A
// query that is a terminal id, or the start of one (t117, vps/t5), ranks the tab that holds
// it first; Enter then focuses that terminal. Every tab row lists its terminal ids.

import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex, InputState, Input } from "gpui-base";
import { agents, spaces, terminals, panes, exec, run, hc, theme, settings, props, closeOverlay, shared, setShared, appHome, checking, readTextFile, writeTextFile } from "herdr";

const MARK = { ansi6: "#22a99a", ansi3: "#e3814f", ansi4: "#5b8def", ansi5: "#8b7cf6", ansi2: "#3fae6a", ansi1: "#d9649a" };

// Space colors, kept by space id in shared "space.colors": a theme
// color name ("ansi6") or a picked #rrggbb. A space seen without one gets
// the theme color fewest spaces use, once; every mod does the same in the
// same order, so they agree, and adding or renaming spaces moves nothing.
const PROJECT_COLORS = ["ansi6", "ansi3", "ansi4", "ansi5", "ansi2", "ansi1"];
function spaceColors() {
  const ids = new Set(spaces().map((p) => p.id));
  const kept = Object.fromEntries(Object.entries(shared("space.colors") ?? {}).filter(([id]) => ids.has(id)));
  let changed = Object.keys(kept).length !== Object.keys(shared("space.colors") ?? {}).length;
  for (const p of spaces()) {
    if (kept[p.id] || p.name === "~") continue;
    const uses = (c) => Object.values(kept).filter((v) => v === c).length;
    kept[p.id] = PROJECT_COLORS.reduce((best, c) => (uses(c) < uses(best) ? c : best));
    changed = true;
  }
  if (changed) setShared("space.colors", kept);
  return kept;
}
/** A color name or #rrggbb as a fill: #rrggbb as is, else MARK, else the theme color. spaceColor() uses it too.
 * @param {any} t theme @param {string} color @returns {string} */
const ink = (t, color) => (color.startsWith("#") ? color : (MARK[color] ?? t[color]));
function spaceColor(t, p) {
  if (p.name === "~") return t.dim;
  return ink(t, spaceColors()[p.id] ?? PROJECT_COLORS[0]);
}

// Keep the whole leading emoji in the avatar (same rule in spaces and picker).
// Newer pictographs such as 🖥 may be drawn as emoji without VS16. A trailing
// selector, modifier or joiner can signal that we matched only part of a glyph.
const EMOJI = /^(?:[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|(?:\p{Emoji_Presentation}|(?=[\u{1F000}-\u{1FFFF}])\p{Extended_Pictographic}|\p{Extended_Pictographic}(?=\uFE0F)|\p{Emoji_Modifier_Base}(?=\p{Emoji_Modifier}))\uFE0F?[\p{Emoji_Modifier}\u{E0020}-\u{E007F}]*(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*)(?![\p{Grapheme_Extend}\p{Emoji_Modifier}\u200D])/u;
function spaceAvatar(name) {
  return EMOJI.exec(name)?.[0] ?? ([...name][0]?.toUpperCase() ?? "?");
}

// Folder rules copied from jankeesvw/herdr-space-folders, mods/space-folders/folders.js at commit
// ef14c74 (MIT, Copyright (c) 2026 Jankees van Woezik, see LICENSE-SPACE-FOLDERS). Changes from the source:
// all() is dropped; folders() takes the frozen copy as `all`, is not exported, and fills a missing list or
// of; placeOf is the finder's own copy; rule() is the source's rule() renamed build() plus a cache; folderOf() reads
// the place once. Source order is kept; each run of left-out source lines is one comment.
// … MOD, NEW_FOLDER, URGENT, FILLS, FILTER, HOSTS, hostOf, filterMachine, machineShown, agentShown, FILE omitted
const key = (machine) => machine ?? "";
const folders = (all, machine) => ({ list: [], of: {}, ...all[key(machine)] });
export const localId = (s) => (s.machine ? s.id.slice(s.machine.length + 1) : s.id);

// … ROW, STEP, indent omitted

// Where a space is now: its first terminal's live folder, else where it was made.
const placeOf = (s, ps) => {
  const tabs = new Set((s.tabs ?? []).map((c) => c.id));
  return ps.find((p) => tabs.has(p.tab) && p.cwd)?.cwd || s.folder;
};

// … readFolders, refreshFolders, saveFolders, homes, expand, newSpaceIn omitted

// A rule of "Collect spaces from" takes a folder and everything in it. "~" is any home, "*" any
// one folder name, and a rule starting with neither "/" nor "~" is a folder name at any depth.
function build(pattern) { // was `export function rule`; see the cache below
  const p = pattern.trim().replace(/\/+$/, "");
  if (!p) return null;
  const body = p.replace(/^~/, "\u0000").split("*").map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*")
    .replace("\u0000", "(?:/home/[^/]+|/Users/[^/]+|/root)");
  return new RegExp(`${/^[/~]/.test(p) ? "^" : "(?:^|/)"}${body}(?:/|$)`);
}

// Changed from the source: each pattern is built once. reach() asks for every rule of every folder on every render,
// and the host interrupted a render with many spaces inside this work. The cache never shrinks: it holds one small
// RegExp per distinct pattern for the life of the module, which is accepted.
const built = new Map();
export function rule(pattern) {
  if (!built.has(pattern)) built.set(pattern, build(pattern));
  return built.get(pattern);
}

// … collects omitted

// How deep into the path a folder's rules reach: 0 when none match. A rule that takes
// ~/code/client wins over one that takes ~/code; a bare "*" reaches least but still counts.
const reach = (f, path) => !path ? 0 : Math.max(0, ...(f.match ?? "").split(",").map((p) => {
  const m = rule(p)?.exec(path);
  return m ? 1 + m.index + m[0].replace(/\/$/, "").length : 0;
}));

// The folder whose rules reach deepest; the first one on a tie.
function deepest(list, score) {
  let best = null, most = 0;
  for (const f of list) { const n = score(f); if (n > most) { best = f; most = n; } }
  return best?.id ?? null;
}

// Where a space goes: where it was dragged (or "" for out of every folder), else the folder whose
// rules reach deepest into the folder it works in.
export function folderOf(s, { list, of }, ps) {
  const id = of[localId(s)];
  if (id !== undefined) return list.some((f) => f.id === id) ? id : null;
  const place = placeOf(s, ps); // changed from the source: once per space, not once per folder
  return deepest(list, (f) => reach(f, place));
}

// … machineFolder and every function after folderOf omitted

/** @typedef {"all"|"blocked"|"done"|"working"|"idle"} Filter */
/** @typedef {{ repo: string, linked: boolean } | null} GitAnswer  repo: JSON [machine, commonDir] */
/** @typedef {Record<Filter, number>} Counts */
/** @typedef {import("gpui-kit").Context} Context */
/** @typedef {import("gpui-kit").KeyEvent} KeyEvent */
/** @typedef {import("herdr").SpaceInfo} SpaceInfo */
/** @typedef {import("herdr").TabInfo} TabInfo */
/** @typedef {import("herdr").AgentInfo} AgentInfo */
/** @typedef {"filter"|"other"} Group */
/** @typedef {import("herdr").PaneInfo} PaneInfo */
/** @typedef {{ address: string, pane: string }} TabTerminal
 *  address: the terminal id; pane: the pane id of the terminal itself, or for a sub-agent of its nearest ancestor with a pane */
/** @typedef {{ w: SpaceInfo, ctx: TabInfo, label: string, mine: AgentInfo[], team: number, s: number, group: Group,
 *   terms: TabTerminal[], hits: string[], focus: string|null }} Match  hits: matched ids; focus: pane id of the best hit */
/** @typedef {{ id: string, name: string, color: string|null, icon?: string, path?: string, match?: string, folded?: boolean }} Folder */
/** @typedef {{ list: Folder[], of: Record<string, string>, at?: number }} MachineFolders  of: local space id → folder id, "" = none */
/** @typedef {Record<string, MachineFolders>} FolderData  key "" = this computer, else the machine name */
/** @typedef {{ w: SpaceInfo, index: number, g: GitAnswer, folder: Folder|null, ctxs: Match[] }} Found  one space with its matches;
 *   folder: the folder of the space's tree */
/** @typedef {{ main: Found, kids: Found[], members: Found[], best: number, blocked: boolean, busy: boolean }} Tree */
/** @typedef {{ folder: Folder|null, machine: string|null, trees: Tree[] }} Block  folder null: that machine's trees in no folder */
/** @typedef {{ f: Folder, machine: string|null }} FolderCrumb  a folder whose header dropped
 *  @typedef {{ tree: ""|"├─"|"└─", folder: FolderCrumb|null, crumb: string[], color: string|null }} Collapsed
 *   tree: the tree glyph at depth 1, else ""; crumb: space names, main checkout first when its head dropped, the row's own
 *   space last; color: the tree's folder color (as a space head's `color`), null = the space color */
/** @typedef {{ kind: "head", w: SpaceInfo, depth: 0|1, tree: ""|"├─"|"└─", dim: boolean, folder: boolean, color: string|null }
 *   | { kind: "folder", f: Folder, machine: string|null }
 *   | { kind: "ctx", w: SpaceInfo, ctx: TabInfo, label: string, mine: AgentInfo[], team: number, depth: 0|1, s: number,
 *       terms: TabTerminal[], hits: string[], focus: string|null, folder: boolean,
 *       collapsed: Collapsed|null }  collapsed null: a plain tab row under a space head
 *   | { kind: "earlier", count: number } | { kind: "divider", count: number } | { kind: "none", filter: Filter, query: string }
 *   | { kind: "new" } | { kind: "space", machine: string|null }} Row */

/** @param {Folder} f @param {string|null} machine @returns {string} "Work", or "Work · vps" for a folder on another machine */
const folderLabel = (f, machine) => (machine ? `${f.name} · ${machine}` : f.name);

const FILTERS = [
  ["b", "blocked"],
  ["d", "done"],
  ["w", "working"],
  ["i", "idle"],
  ["a", "all"],
];
const FILTER_KEYS = Object.fromEntries(FILTERS);
const CACHE = "space-finder.git";
const GIT_TIMEOUT = 5000;
const LOG_FILE = "space-finder.log";
const LOG_LINES = 200;
const WORD_START = /[\s\-_./:]/;
// An id match outranks every fuzzy match: score() adds at most 33 points per query character.
export const ID_PREFIX = 100000;
export const ID_EXACT = 200000;
const ID_SHAPE = /^t\d[0-9a-z]*$/;

// Where a space is now: its first terminal's live folder, else where it was made.
// `ps`: panes(), read once by the caller (each read copies every pane).
function place(s, ps) {
  const tabs = new Set((s.tabs ?? []).map((c) => c.id));
  return ps.find((p) => tabs.has(p.tab) && p.cwd)?.cwd || s.folder;
}
const where = (s, ps) => JSON.stringify([s.machine ?? null, place(s, ps)]);

/** Case-insensitive subsequence match, best alignment. A consecutive match and a word-start match score more; a gap costs.
 * @param {string} query @param {string} text  space name + tab label + agent program names
 * @returns {number|null} null when query is no subsequence of text; 0 for an empty query */
export function score(query, text) {
  const q = [...query.toLowerCase()];
  const t = [...text.toLowerCase()];
  if (!q.length) return 0;
  let prev = null;
  for (const [i, c] of q.entries()) {
    const row = new Array(t.length).fill(null);
    let gapped = -Infinity; // best of prev[k] + k over k < j - 1
    for (let j = 0; j < t.length; j++) {
      if (i && j >= 2 && prev[j - 2] !== null) gapped = Math.max(gapped, prev[j - 2] + (j - 2));
      if (t[j] !== c) continue;
      const start = j === 0 || WORD_START.test(t[j - 1]) ? 8 : 0;
      const consecutive = i && prev[j - 1] !== null ? prev[j - 1] + 15 : -Infinity;
      const best = i ? Math.max(consecutive, gapped - j + 1) : 0;
      if (best > -Infinity) row[j] = 10 + start + best;
    }
    prev = row;
  }
  const best = Math.max(...prev.map((v) => v ?? -Infinity));
  return best === -Infinity ? null : Math.max(1, best);
}

// The next two functions follow Herdr's tabs mod (~/.config/herdr-app/mods/tabs/main.js, lines 14-28;
// Apache-2.0, see LICENSE-APACHE): the finder shows the text the tab bar shows.

// Same as the agents mod: drops a status glyph, keeps a leading bracket or quote.
const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").replace(/^\[ [!.] \] /, "").trim();

/** The tab bar's label for a tab. A tab Herdr named (unnamed, or after its program) follows its agent's live
 * title; a name the person gave stays.
 * @param {TabInfo} tab @param {PaneInfo|undefined} lead @returns {string} */
export function tabLabel(tab, lead) {
  const prog = lead?.program?.name;
  const base = tab.named ? tab.name : prog ?? "Terminal";
  if (!lead?.program?.agent) return base;
  const live = clean(lead.title);
  // clean() would strip a path's leading ~ or /: test the title with only its status glyph gone.
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling = live && live !== lead.terminal && live !== prog && !path && !live.includes("@") && live.toLowerCase() !== lead.program.key;
  return (tab.name === prog || !tab.named) && telling ? live : base;
}

/** Each tab's lead pane: its first pane whose program is an agent, else its first pane. One pass in pane order.
 * @param {PaneInfo[]} panes @returns {Map<string, PaneInfo>} keyed by tab id; a tab with no pane has no entry */
export function leadsByTab(panes) {
  const leads = new Map();
  for (const p of panes) {
    const kept = leads.get(p.tab);
    if (!kept || (!kept.program?.agent && p.program?.agent)) leads.set(p.tab, p);
  }
  return leads;
}

/** Every tab's terminals: pane terminals in pane order, then live sub-agents in parent-walk order.
 * A sub-agent belongs to the tab of its nearest ancestor with a pane; a terminal with its own pane belongs to that pane only.
 * @param {PaneInfo[]} panes @param {Record<string, any>[]} terminals @returns {Map<string, TabTerminal[]>} keyed by tab id */
export function terminalsByTab(panes, terminals) {
  const withPane = new Set(panes.map((p) => p.terminal).filter(Boolean));
  const kids = new Map();
  for (const x of terminals) {
    if (x.state !== "live" || withPane.has(x.address)) continue;
    kids.set(x.parent, [...(kids.get(x.parent) ?? []), x.address]);
  }
  const byTab = new Map();
  const add = (tab, term) => byTab.set(tab, [...(byTab.get(tab) ?? []), term]);
  for (const p of panes.filter((x) => x.terminal)) add(p.tab, { address: p.terminal, pane: p.pane });
  for (const p of panes.filter((x) => x.terminal)) {
    const walk = (address) => (kids.get(address) ?? []).forEach((k) => (add(p.tab, { address: k, pane: p.pane }), walk(k)));
    walk(p.terminal);
  }
  return byTab;
}

/** Id match of a query against one terminal id. Null unless the bare part of the query (after any `machine/`)
 * is `t`, a digit, then base-36 characters. Compares case-insensitively against the full id and, for a query
 * without `/`, the part after the id's `/`.
 * @param {string} query trimmed @param {string} terminalId
 * @returns {number|null} ID_EXACT on equality, ID_PREFIX on a prefix, else null */
export function idMatch(query, terminalId) {
  const q = query.toLowerCase();
  if (!ID_SHAPE.test(q.slice(q.lastIndexOf("/") + 1))) return null;
  const id = terminalId.toLowerCase();
  const forms = q.includes("/") ? [id] : [id, id.slice(id.lastIndexOf("/") + 1)];
  if (forms.includes(q)) return ID_EXACT;
  return forms.some((f) => f.startsWith(q)) ? ID_PREFIX : null;
}

/** @param {string|null} machine @param {string} stdout  line 1 toplevel, line 2 common dir
 * @returns {GitAnswer}  linked when commonDir !== `${toplevel}/.git` */
export function worktree(machine, stdout) {
  const [top, common] = stdout.trim().split("\n");
  if (!top || !common) return null;
  return { repo: JSON.stringify([machine, common]), linked: common !== `${top}/.git` };
}

/** The two-group rule: the group of a tab that matches the query.
 * @param {Filter} filter @param {string} query  trimmed @param {string|null} status
 * @returns {Group|null} "filter" when filter is all or status equals it; else "other" when query is set; else null */
export function groupOf(filter, query, status) {
  if (filter === "all" || status === filter) return "filter";
  return query ? "other" : null;
}

/** The opening filter: the first of blocked, then done, that some tab in ws has; else all.
 *  Counts every tab of every space given, whatever its machine.
 * @param {SpaceInfo[]} ws spaces(), read once by the caller @returns {Filter} */
export function openingFilter(ws) {
  const seen = new Set(ws.flatMap((w) => w.tabs.map((c) => c.status)));
  return ["blocked", "done"].find((f) => seen.has(f)) ?? "all";
}

/** The cutoff for a query: a candidate stays when it has a terminal id match, or when its fuzzy score is at least
 *  half the best fuzzy score of all candidates. Exactly half stays. With an empty query every score is 0, so all stay.
 * @template {{ fuzzy: number|null, id: number|null }} T
 * @param {T[]} candidates every tab that matches, from both groups; fuzzy from score(), id the best idMatch() or null
 * @returns {T[]} a new array in input order; the input is not changed */
export function strong(candidates) {
  const best = Math.max(0, ...candidates.map((c) => c.fuzzy ?? 0));
  return candidates.filter((c) => c.id !== null || (c.fuzzy ?? 0) * 2 >= best);
}

/** Each space's main checkout: for a worktree space, the first main checkout of its [machine, repo]; else the space itself.
 * @template {{ g: GitAnswer }} T @param {T[]} found @returns {Map<T, T>} */
export function mainOf(found) {
  const mains = new Map();
  for (const p of found) if (p.g && !p.g.linked && !mains.has(p.g.repo)) mains.set(p.g.repo, p);
  return new Map(found.map((p) => [p, (p.g?.linked && mains.get(p.g.repo)) || p]));
}

/** Each space's folder, found once per main checkout in that space's own machine's folders. A worktree space takes its
 *  main checkout's folder. The folder is the object from `all`, not a copy. With no data, every space maps to null.
 * @template {{ w: SpaceInfo, g: GitAnswer }} T
 * @param {T[]} found @param {FolderData} all @param {PaneInfo[]} ps @returns {Map<T, Folder|null>} */
export function treeFolders(found, all, ps) {
  const mains = mainOf(found);
  const own = new Map();
  for (const main of new Set(mains.values())) {
    const data = folders(all, main.w.machine ?? null);
    const id = folderOf(main.w, data, ps);
    own.set(main, data.list.find((f) => f.id === id) ?? null);
  }
  return new Map(found.map((p) => [p, own.get(mains.get(p))]));
}

/** Nests each worktree space under the first main checkout of its [machine, repo]; both need a git answer.
 * Keeps only trees with a match. Sets best, blocked and busy. Does not order.
 * @param {Found[]} found @returns {Tree[]} */
export function nest(found) {
  const mains = mainOf(found);
  const kids = new Map();
  for (const p of found) {
    const main = mains.get(p);
    if (main !== p) kids.set(main, [...(kids.get(main) ?? []), p]);
  }
  const nested = new Set([...kids.values()].flat());
  const best = (m) => Math.max(0, ...m.ctxs.map((c) => c.s));
  return found
    .filter((p) => !nested.has(p))
    .map((p) => ({ main: p, kids: kids.get(p) ?? [] }))
    .map((t) => ({ ...t, members: [t.main, ...t.kids] }))
    .filter((t) => t.members.some((m) => m.ctxs.length))
    .map((t) => ({
      ...t,
      best: Math.max(...t.members.map(best)),
      blocked: t.members.some((m) => m.w.status === "blocked"),
      busy: t.members.some((m) => m.w.status),
    }));
}

/** A new array, input untouched. With a query: best score, then blocked first, then space index.
 * Without: blocked first, then space index.
 * @param {Tree[]} trees @param {string} query @returns {Tree[]} */
export function order(trees, query) {
  const byIndex = (a, b) => a.main.index - b.main.index;
  const byBlocked = (a, b) => b.blocked - a.blocked;
  if (query) return [...trees].sort((a, b) => b.best - a.best || byBlocked(a, b) || byIndex(a, b));
  return [...trees].sort((a, b) => byBlocked(a, b) || byIndex(a, b));
}

/** One group's ordered trees as blocks, in sidebar order: for this computer, then each other machine by name in
 *  code-point order (`.sort()`, as the sidebar), that machine's folders in list order, then its no-folder block.
 *  A tree joins the block whose folder is the same object as `tree.main.folder` (identity on the frozen copy, so equal
 *  ids on two machines never merge); a tree in no folder joins its machine's no-folder block. Only blocks with a tree.
 *  Trees keep their order inside a block. Sorting breaks every tie explicitly and never relies on sort stability:
 *  with a query, best tree score first, then sidebar position; without, a block holding a blocked tree first,
 *  then sidebar position.
 * @param {Tree[]} trees ordered by order() @param {FolderData} all @param {string} query trimmed @returns {Block[]} */
export function folderBlocks(trees, all, query) {
  const machineOf = (t) => t.main.w.machine ?? null;
  const names = [...new Set(trees.map(machineOf).filter((m) => m !== null))].sort();
  const blocks = [null, ...names].flatMap((machine) => {
    const mine = trees.filter((t) => machineOf(t) === machine);
    return [...folders(all, machine).list, null].map((folder) => ({
      folder, machine, trees: mine.filter((t) => (t.main.folder ?? null) === folder),
    }));
  });
  const ranked = blocks.map((b, position) => ({ b, position })).filter(({ b }) => b.trees.length);
  const best = ({ b }) => Math.max(...b.trees.map((t) => t.best));
  const blocked = ({ b }) => b.trees.some((t) => t.blocked);
  const byPosition = (x, y) => x.position - y.position;
  if (query) ranked.sort((x, y) => best(y) - best(x) || byPosition(x, y));
  else ranked.sort((x, y) => blocked(y) - blocked(x) || byPosition(x, y));
  return ranked.map(({ b }) => b);
}

const tabCount = (trees) => trees.reduce((n, t) => n + t.members.reduce((m, f) => m + f.ctxs.length, 0), 0);

/** @param {Row[]} rows @returns {Row[]} rows other than "head", "folder", "divider" and "none" */
export function pickable(rows) {
  return rows.filter((r) => !["head", "folder", "divider", "none"].includes(r.kind));
}

/** One log line: ISO time, level, message and, for an error, its message and stack frames on the same line.
 *  @param {"warn"|"error"} level @param {string} message @param {unknown} [error] @param {Date} [now] @returns {string} */
export function logEntry(level, message, error, now = new Date()) {
  return `${now.toISOString()} ${level.toUpperCase()} ${message}${errorDetail(error)}\n`;
}

/** " | Error: boom ⟶ at …": the message, then the stack frames after " ⟶ ". A QuickJS stack holds only frames, so the
 *  message comes from String(error). Every line break becomes " ⏎ ", so an entry stays on one line. */
function errorDetail(error) {
  if (error === undefined) return "";
  const text = String(error);
  const stack = String(error?.stack ?? "");
  const frames = stack.startsWith(text) ? stack.slice(text.length) : stack;
  const flat = (t) => t.split("\n").map((l) => l.trim()).filter(Boolean).join(" ⏎ ");
  return ` | ${flat(text)}${frames.trim() ? ` ⟶ ${flat(frames)}` : ""}`;
}

/** The last `max` lines of a log. @param {string} text @param {number} max @returns {string} */
export function trimLog(text, max) {
  const lines = text.split("\n").filter(Boolean);
  return lines.length <= max ? text : `${lines.slice(-max).join("\n")}\n`;
}

const withoutTime = (line) => line.slice(line.indexOf(" ") + 1).split(" ⟶ ")[0];
const lastLine = (text) => {
  const lines = text.trimEnd().split("\n");
  return lines[lines.length - 1];
};
const sameAsLast = (before, line) => withoutTime(lastLine(before)) === withoutTime(line.trimEnd());

let queue = Promise.resolve();

/** Appends one line to `space-finder.log` in the app folder, keeping the last LOG_LINES. Writes run one at a time, so
 *  the read snapshot stays current. A line equal to the last one (apart from its time and stack frames) is skipped, so a failing
 *  render() cannot flood the file. Does nothing while `herdr-app check` loads the mod. A failed write is dropped.
 *  @param {"warn"|"error"} level @param {string} message @param {unknown} [error] @returns {Promise<void>} */
export function log(level, message, error) {
  if (checking()) return Promise.resolve();
  const line = logEntry(level, message, error);
  queue = queue.then(async () => {
    try {
      const path = `${appHome()}/${LOG_FILE}`;
      const before = await readTextFile(path);
      if (before && sameAsLast(before, line)) return;
      await writeTextFile(path, trimLog((before ?? "") + line, LOG_LINES), before);
    } catch {
      // A log that cannot be written must never break the finder.
    }
  });
  return queue;
}

/** Wraps a method: an error it throws, or a promise it rejects, is logged, then thrown again for herdr-app.
 *  @param {string} name @param {Function} fn @returns {Function} */
export function guard(name, fn) {
  return function guarded(...args) {
    const fail = (error) => {
      log("error", `${name} failed`, error);
      throw error;
    };
    try {
      const result = fn.apply(this, args);
      return typeof result?.then === "function" ? result.catch(fail) : result;
    } catch (error) {
      return fail(error);
    }
  };
}

export default class SpaceFinder extends View {
  /** Mode filter; filter openingFilter(spaces()); query ""; this.git from the shared cache.
   *  Spawns `hc machine ls` and refresh(cx).
   *  @param {unknown} _props @param {Context} cx @returns {void} */
  init(_props, cx) {
    this.mode = "filter";
    this.filter = openingFilter(spaces());
    this.query = "";
    this.git = { ...(shared(CACHE) ?? {}) };
    this.folders = JSON.parse(JSON.stringify(shared("space-folders") ?? {}));
    this.input = InputState.new({ placeholder: "/ to search" });
    this.input.on("change", (_e, cx) => {
      this.query = this.input.value();
      this.at = this.home();
      cx.notify();
    });
    this.input.on("submit", (_e, cx) => this.go(pickable(this.rows())[this.at], cx));
    this.at = null;
    this.scroll = 0;
    this.showEarlier = false;
    this.machines = [];
    this.handle = cx.focus_handle();
    this.refocus();
    cx.timer.after(600, () => this.refocus());
    cx.spawn(async (cx) => {
      try {
        const r = await hc(["machine", "ls", "--json"]);
        if (r.code === 0) this.machines = (JSON.parse(r.stdout).machines ?? []).filter((m) => m.state === "connected" && !m.temporary).map((m) => m.name);
      } catch (error) {
        log("warn", "machine list unavailable", error);
        // No machine list: the finder still offers this computer.
      }
      cx.notify();
    });
    cx.spawn((cx) => this.refresh(cx));
  }

  /** Closes this overlay (the picker's close(); renamed because herdr.d.ts reserves async close(cx)). */
  leave() {
    closeOverlay(props().overlay);
  }

  /** The cursor's first place: the first tab row. @returns {number} index into pickable(rows()) */
  home() {
    return Math.max(0, pickable(this.rows()).findIndex((r) => r.kind === "ctx"));
  }

  /** Every tab that matches the query and is not a weak match, one Found for EVERY space in space order, also a
   *  space with no match (an empty ctxs keeps a main checkout available as a dimmed head above a matching worktree).
   *  Hides weak matches first (strong()), then counts each kept match in the chip counts before groupOf; drops a
   *  tab whose group is null; computes the agent team only for kept tabs.
   *  @param {string} q trimmed query @returns {{ found: Found[], counts: Counts }} */
  matches(q) {
    const all = agents();
    const ts = terminals();
    const live = ts.filter((x) => x.state === "live");
    const teamOf = (addrs) => {
      let n = 0;
      const walk = (a) => live.filter((x) => x.parent === a).forEach((k) => (n++, walk(k.address)));
      addrs.forEach(walk);
      return n;
    };
    const ps = panes();
    const byTab = terminalsByTab(ps, ts);
    const leads = leadsByTab(ps);
    const counts = { all: 0, blocked: 0, done: 0, working: 0, idle: 0 };
    const base = spaces().map((w, index) => ({ w, index, g: this.git[where(w, ps)] ?? null }));
    const folderAt = treeFolders(base, this.folders, ps);
    const lists = base.map((p) => {
      const folder = folderAt.get(p);
      const candidates = [];
      for (const ctx of p.w.tabs) {
        const mine = all.filter((a) => a.tab === ctx.id);
        const label = tabLabel(ctx, leads.get(ctx.id));
        const fuzzy = score(q, [...(folder ? [folder.name] : []), p.w.name, label, ...(ctx.named ? [ctx.name] : []), ...mine.map((a) => a.program?.name ?? "")].join(" "));
        const terms = byTab.get(ctx.id) ?? [];
        const scored = terms.map((term) => ({ term, id: idMatch(q, term.address) })).filter((x) => x.id !== null);
        if (fuzzy === null && !scored.length) continue;
        const best = scored.reduce((top, x) => (x.id > (top?.id ?? 0) ? x : top), null);
        candidates.push({ ctx, label, mine, terms, scored, best, fuzzy, id: best?.id ?? null });
      }
      return { p, folder, candidates };
    });
    const kept = new Set(strong(lists.flatMap((l) => l.candidates)));
    const found = lists.map(({ p, folder, candidates }) => {
      const { w } = p;
      const ctxs = [];
      for (const { ctx, label, mine, terms, scored, best, fuzzy } of candidates.filter((c) => kept.has(c))) {
        const s = Math.max(fuzzy ?? 0, best?.id ?? 0);
        const hits = scored.map((x) => x.term.address);
        counts.all++;
        if (ctx.status) counts[ctx.status]++;
        const group = groupOf(this.filter, q, ctx.status);
        if (group) ctxs.push({ w, ctx, label, mine, team: teamOf(mine.map((a) => a.address)), s, group, terms, hits, focus: best?.term.pane ?? null });
      }
      if (q) ctxs.sort((a, b) => b.s - a.s);
      return { ...p, folder, ctxs };
    });
    return { found, counts };
  }

  /** The ONE row-building function. Builds each group with nest then order. Adds the filter group's trees (without a
   *  query, quiet trees fold under the earlier row); when the other-filter group has trees, a divider row and those
   *  trees; a "none" row only when both groups are empty; then the "new" and "space" rows. Puts chip counts (tabs
   *  matching the query without weak matches, before the filter) on the result as `counts`.
   *  Collapse rules, per group: a space that shows one tab gets one collapsed row and no space head. A tree whose main
   *  checkout shows no tab and whose only shown worktree space shows one tab drops the dim main head; the main checkout
   *  goes into the breadcrumb. A folder block of one row drops its folder header; the folder goes into the breadcrumb.
   *  @returns {Row[] & { counts: Counts }} */
  rows() {
    const q = this.query.trim();
    const { found, counts } = this.matches(q);
    const forest = (group) => order(nest(found.map((f) => ({ ...f, ctxs: f.ctxs.filter((c) => c.group === group) }))), q);
    const trees = forest("filter");
    const others = forest("other");
    const out = [];
    const add = (t, folder) => {
      const color = folder?.color || null;
      const head = { folder: Boolean(folder), color };
      const tabs = (f, depth) => f.ctxs.map((c) => ({ kind: "ctx", ...c, depth, folder: head.folder, collapsed: null }));
      const solo = (f, depth, tree, crumb) => ({ kind: "ctx", ...f.ctxs[0], depth, folder: head.folder, collapsed: { tree, folder: null, crumb, color } });
      const shown = t.kids.filter((k) => k.ctxs.length);
      const only = shown.length === 1 && shown[0].ctxs.length === 1 ? shown[0] : null;
      if (!t.main.ctxs.length && only) return [solo(only, 0, "", [t.main.w.name, only.w.name])];
      const top = t.main.ctxs.length === 1
        ? [solo(t.main, 0, "", [t.main.w.name])]
        : [{ kind: "head", w: t.main.w, depth: 0, tree: "", dim: !t.main.ctxs.length, ...head }, ...tabs(t.main, 0)];
      return top.concat(shown.flatMap((k, n) => {
        const tree = n === shown.length - 1 ? "└─" : "├─";
        if (k.ctxs.length === 1) return [solo(k, 1, tree, [k.w.name])];
        return [{ kind: "head", w: k.w, depth: 1, tree, dim: false, ...head }, ...tabs(k, 1)];
      }));
    };
    const emit = (list) => folderBlocks(list, this.folders, q).forEach((b) => {
      const block = b.trees.flatMap((t) => add(t, b.folder));
      if (b.folder && block.length === 1) {
        const [row] = block;
        out.push({ ...row, folder: false, collapsed: { ...row.collapsed, folder: { f: b.folder, machine: b.machine } } });
        return;
      }
      if (b.folder) out.push({ kind: "folder", f: b.folder, machine: b.machine });
      out.push(...block);
    });
    const busy = trees.filter((t) => q || t.busy);
    const quiet = trees.filter((t) => !q && !t.busy);
    emit(busy);
    if (quiet.length) {
      out.push({ kind: "earlier", count: quiet.reduce((n, t) => n + t.members.filter((m) => m.ctxs.length).length, 0) });
      if (this.showEarlier) emit(quiet);
    }
    if (others.length) {
      out.push({ kind: "divider", count: tabCount(others) });
      emit(others);
    }
    if (!trees.length && !others.length) out.push({ kind: "none", filter: this.filter, query: q });
    out.push({ kind: "new" });
    out.push({ kind: "space", machine: null });
    for (const m of this.machines) out.push({ kind: "space", machine: m });
    out.counts = counts;
    return out;
  }

  /** All key handling. ctrl-d first (closes the selected tab), so `d` never closes. Filter mode: Esc leaves;
   *  b d w i a set the filter; "/" enters search; Enter goes. Search mode: Esc returns to filter mode keeping the query;
   *  other characters stay unhandled so the Input gets them. Up/Down in both modes.
   *  @param {KeyEvent} e @param {Context} cx @returns {void} */
  onKey(e, cx) {
    const rows = pickable(this.rows());
    const sel = rows[this.at];
    const k = e.key;
    const m = e.modifiers ?? {};
    if (m.control) {
      if (k !== "d") return;
      if (sel?.kind !== "ctx") return;
      this.leave();
      run("tab.close", { id: sel.ctx.id });
    } else if (k === "escape") {
      if (this.mode === "search") {
        this.mode = "filter";
        this.refocus();
      } else this.leave();
    } else if (k === "down") this.at = (this.at + 1) % rows.length;
    else if (k === "up") this.at = (this.at + rows.length - 1) % rows.length;
    else if (this.mode === "filter" && !m.alt && !m.platform) {
      const ch = (e.key_char ?? k).toLowerCase();
      if (ch === "/") {
        this.mode = "search";
        this.refocus();
      } else if (k === "enter") this.go(sel, cx);
      else if (ch in FILTER_KEYS) {
        this.filter = FILTER_KEYS[ch];
        this.at = this.home();
      } else return;
    } else return;
    cx.stop_propagation();
    cx.notify();
  }

  /** As picker; the earlier row calls refocus(). @param {Row|undefined} r @param {Context} cx @returns {void} */
  go(r, cx) {
    if (!r) return;
    if (r.kind === "earlier") {
      this.at = pickable(this.rows()).findIndex((x) => x.kind === "earlier");
      this.showEarlier = !this.showEarlier;
      this.refocus();
      cx.notify();
      return;
    }
    this.leave();
    if (r.kind === "ctx") {
      run("tab.select", { id: r.ctx.id });
      if (r.focus) run("pane.focus", { pane: r.focus });
    } else if (r.kind === "new") run("tab.new");
    else if (r.kind === "space") run("space.new", { machine: r.machine ?? "" });
  }

  /** Asks git about each distinct place in the background: one queue per machine, one exec at a time, timeout 5000 ms.
   *  Writes each answer to shared "space-finder.git", pruned to current places. Copies an answer into this.git only
   *  when this.git has no entry for its place. A rejected or timed-out exec writes nothing (the cached answer stays).
   *  @param {Context} cx @returns {Promise<void>} */
  async refresh(cx) {
    const ps = panes();
    const places = new Map();
    for (const w of spaces()) places.set(where(w, ps), w);
    const queues = new Map();
    for (const key of places.keys()) {
      const machine = JSON.parse(key)[0];
      queues.set(machine, [...(queues.get(machine) ?? []), key]);
    }
    await Promise.all([...queues.values()].map(async (keys) => {
      for (const key of keys) await this.learn(key, places, cx);
    }));
  }

  /** One place's git answer: ask, then cache.
   *  @param {string} key JSON [machine, cwd] @param {Map<string, SpaceInfo>} places @param {Context} cx @returns {Promise<void>} */
  async learn(key, places, cx) {
    const [machine, cwd] = JSON.parse(key);
    let r;
    try {
      r = await exec("git", ["rev-parse", "--path-format=absolute", "--show-toplevel", "--git-common-dir"], { cwd, on: machine, timeout: GIT_TIMEOUT });
    } catch {
      // An unreachable machine is normal, so it is not logged: every open would add one line per place.
      return;
    }
    const known = r.code === 0 || /not a git repository/i.test(r.stderr ?? "");
    if (!known) return;
    const answer = r.code === 0 ? worktree(machine, r.stdout) : null;
    const kept = Object.fromEntries(Object.entries(shared(CACHE) ?? {}).filter(([k]) => places.has(k)));
    setShared(CACHE, { ...kept, [key]: answer });
    if (!(key in this.git)) {
      this.git[key] = answer;
      cx.notify();
    }
  }

  /** Focuses the input in search mode and the list handle in filter mode. */
  refocus() {
    if (this.mode === "search") this.input.focus();
    else this.handle.focus();
  }

  glyph(t, st) {
    if (st === "working") return svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900);
    return div().w(12).flex_none().text_color(t[st] ?? t.dim).child(st === "idle" ? "○" : st ? "●" : "·");
  }

  /** The 18px space avatar: the leading emoji or first letter, white on `color` when set, else the space color.
   *  @param {any} t theme @param {SpaceInfo} w @param {string|null} color a folder color, or null @returns {any} */
  avatar(t, w, color) {
    return h_flex().size(18).rounded(5).bg(color ? ink(t, color) : spaceColor(t, w)).items_center().justify_center().text_size(10.5).font_bold().text_color("#ffffff").child(spaceAvatar(w.name));
  }

  /** A plain tab row: the status glyph. A collapsed row: the tree glyph (when set), the status glyph,
   *  the avatar, the breadcrumb, then a dim "·".
   *  @param {any} t theme @param {Row} r a "ctx" row @returns {any[]} */
  lead(t, r) {
    const glyph = this.glyph(t, r.ctx.status);
    const c = r.collapsed;
    if (!c) return [glyph];
    const text = [...(c.folder ? [folderLabel(c.folder.f, c.folder.machine)] : []), ...c.crumb].join(" › ");
    const crumb = h_flex().flex_1().min_w(0).overflow_hidden().gap(6).items_center().text_color(t.dim)
      .when(Boolean(c.folder), (el) => el.child(svg("mods/workspace-chrome/folder.svg").size(14).flex_none().text_color(c.folder.f.color ? ink(t, c.folder.f.color) : t.dim)))
      .child(div().min_w(0).truncate().child(text));
    return [
      ...(c.tree ? [div().text_color(t.dim).child(c.tree)] : []),
      glyph,
      this.avatar(t, r.w, c.color),
      crumb,
      div().text_color(t.dim).child("·"),
    ];
  }

  /** A tab's terminal ids, dim; the ids the query matches, bright. Does not shrink, so the tab label truncates first.
   *  @param {any} t theme @param {Row} r a "ctx" row */
  idLabel(t, r) {
    const parts = r.terms.flatMap(({ address }, i) => [
      ...(i ? [div().child(" · ")] : []),
      div().text_color(r.hits.includes(address) ? t.foreground : t.dim).child(address),
    ]);
    return h_flex().flex_none().text_size(11).text_color(t.dim).children(parts);
  }

  /** As picker, plus: chip row under the title (active chip highlighted); placeholder "/ to search"; head and ctx rows
   *  indented by depth with the tree glyph; dim head; divider row ("in other filters: N"); "none" row
   *  ("No blocked tabs", "No tabs match");
   *  on_key_down → onKey. First cursor: current tab if shown, else first ctx row. */
  render() {
    const t = theme();
    const rows = this.rows();
    const choices = pickable(rows);
    // Opens on where you are.
    if (this.at === null) {
      const here = choices.findIndex((r) => r.kind === "ctx" && r.w.active && r.ctx.active);
      this.at = here >= 0 ? here : this.home();
    }
    this.at = Math.min(this.at, choices.length - 1);
    const sel = choices[this.at];
    // One continuous strip: each row (and the group title before it) at a fixed
    // y. Scrolling moves the strip only as far as it takes to keep the selected
    // row in view, so the arrows can't run the selection off the list.
    const H = { head: 29, folder: 29, earlier: 35, divider: 35, new: 36, ctx: 32, space: 32, none: 32 };
    const tops = [];
    let y = 0;
    rows.forEach((r) => { tops.push(y); y += H[r.kind] ?? 32; });
    const total = y;
    const height = Math.min(320, this.listHeight ?? 320);
    const fixed = total > height;
    const maxScroll = Math.max(0, total - height);
    this.scroll = Math.max(0, Math.min(this.scroll, maxScroll));
    const si = rows.indexOf(sel);
    if (si >= 0) {
      if (tops[si] < this.scroll) this.scroll = tops[si];
      if (tops[si] + (H[sel.kind] ?? 32) > this.scroll + height) this.scroll = tops[si] + (H[sel.kind] ?? 32) - height;
    }
    const place = (el, i) =>
      fixed
        ? el.absolute().left(0).right(0).top(tops[i] - this.scroll).bottom(height - (tops[i] + (H[rows[i].kind] ?? 32) - this.scroll))
        : el;
    const visible = (i) => !fixed || (tops[i] + (H[rows[i].kind] ?? 32) > this.scroll && tops[i] < this.scroll + height);

    const row = (r) => {
      if (r.kind === "head") {
        return h_flex()
          .px(10)
          .pl(10 + r.depth * 18 + (r.folder ? 18 : 0))
          .pt(10)
          .pb(3)
          .gap(8)
          .items_center()
          .text_size(11)
          .font_semibold()
          .text_color(t.dim)
          .when(r.dim, (el) => el.opacity(0.5))
          .when(Boolean(r.tree), (el) => el.child(div().text_color(t.dim).child(r.tree)))
          .child(this.avatar(t, r.w, r.color))
          .child(r.w.name);
      }
      if (r.kind === "folder") {
        return h_flex()
          .px(10)
          .pt(10)
          .pb(3)
          .gap(8)
          .items_center()
          .text_size(11)
          .font_semibold()
          .text_color(t.dim)
          .child(svg("mods/workspace-chrome/folder.svg").size(14).flex_none().text_color(r.f.color ? ink(t, r.f.color) : t.dim))
          .child(folderLabel(r.f, r.machine));
      }
      if (r.kind === "none") {
        const text = r.query ? "No tabs match" : r.filter === "all" ? "No tabs" : `No ${r.filter} tabs`;
        return h_flex().id("sf-none").px(14).h(32).items_center().text_color(t.dim).child(text);
      }
      if (r.kind === "divider") {
        return h_flex()
          .id("sf-divider")
          .mt(6)
          .px(10)
          .py(6)
          .border_t(1)
          .border_color(t.border)
          .text_size(12)
          .text_color(t.dim)
          .child(`in other filters: ${r.count}`);
      }
      if (r.kind === "earlier") {
        return h_flex()
          .id("sf-earlier")
          .mt(6)
          .px(10)
          .py(6)
          .border_t(1)
          .border_color(t.border)
          .text_size(12)
          .text_color(t.dim)
          .cursor_pointer()
          .when(r === sel, (el) => el.bg(t.hover).text_color(t.foreground))
          .hover((s) => s.bg(t.hover).text_color(t.foreground))
          .on_click((_e, cx) => this.go(r, cx))
          .child(`earlier: ${r.count} quiet space${r.count > 1 ? "s" : ""} ${this.showEarlier ? "▴" : "▾"}`);
      }
      const on = r === sel;
      if (r.kind === "new" || r.kind === "space") {
        const label = r.kind === "new" ? "new tab" : r.machine ? `new space on ${r.machine}` : "new space";
        return h_flex()
          .id(r.kind === "new" ? "sf-new" : `sf-space-${r.machine ?? "here"}`)
          .mx(4)
          .when(r.kind === "new", (el) => el.mt(4))
          .px(10)
          .h(32)
          .items_center()
          .rounded(7)
          .gap(8)
          .text_color(t.muted)
          .cursor_pointer()
          .when(on, (el) => el.bg(t.hover))
          .hover((s) => s.bg(t.hover))
          .on_click((_e, cx) => this.go(r, cx))
          .child(div().w(12).child("+"))
          .child(label);
      }
      const who = r.mine.map((a) => a.program?.name ?? "agent").join(" · ");
      const here = r.w.active && r.ctx.active;
      return h_flex()
        .id(`sf-${r.ctx.id}`)
        .mx(4)
        .px(10)
        .pl(10 + r.depth * 18 + (r.folder ? 18 : 0))
        .h(32)
        .rounded(7)
        .gap(10)
        .items_center()
        .cursor_pointer()
        .when(on, (el) => el.bg(t.hover))
        .hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => this.go(r, cx))
        .children(this.lead(t, r))
        .child(div().flex_1().truncate().text_color(t.foreground).when(here, (d) => d.font_semibold()).child(r.label))
        .when(r.ctx.status === "blocked", (el) => el.child(div().text_size(11).text_color(t.blocked).child("needs you")))
        .when(r.ctx.status === "done", (el) => el.child(div().text_size(11).text_color(t.done).child("finished")))
        .child(div().text_size(11).text_color(t.dim).child(who + (r.team ? `  +${r.team}` : "")))
        .when(r.terms.length > 0, (el) => el.child(this.idLabel(t, r)));
    };

    const chip = ([letter, name]) =>
      h_flex()
        .id(`sf-chip-${name}`)
        .px(8)
        .py(2)
        .gap(4)
        .rounded(5)
        .text_size(11)
        .text_color(name === this.filter ? t.foreground : t.dim)
        .when(name === this.filter, (el) => el.bg(t.hover).font_semibold())
        .cursor_pointer()
        .hover((s) => s.bg(t.hover))
        .on_click((_e, cx) => {
          this.filter = name;
          this.at = this.home();
          cx.notify();
        })
        .child(`${letter} ${name} ${rows.counts[name]}`);

    return v_flex()
      .id("space-finder")
      .track_focus(this.handle)
      .w_full()
      .min_h(0)
      .p(18)
      .gap(10)
      .bg(t.popover)
      .text_size(13)
      .on_key_down((e, cx) => this.onKey(e, cx))
      .child(h_flex().items_center().child(div().flex_1().text_size(15).font_semibold().text_color(t.foreground).child("Space finder")).child(div().id("sf-esc").px(6).py(2).rounded(5).text_size(11).text_color(t.dim).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground)).on_click(() => this.leave()).child("Esc")))
      .child(h_flex().gap(4).flex_wrap().children(FILTERS.map(chip)))
      .child(
        h_flex().h(36).flex_none().px(10).gap(8).items_center().rounded(9).border_1().border_color(this.mode === "search" ? t.accent : t.border).bg(t.background)
          .child(svg("mods/workspace-chrome/search.svg").size(15).text_color(t.dim))
          .child(Input.new(this.input).flex_1().h_full().text_size(12.8).text_color(t.foreground)),
      )
      .child(
        v_flex()
          .id("sf-list")
          .on_size_change((size, cx) => {
            this.listHeight = size.height / settings().zoom;
            cx.notify();
          })
          .h(Math.min(320, total))
          .min_h(0)
          .mb(6)
          .when(fixed, (el) =>
            el.overflow_hidden().on_scroll_wheel((e, cx) => {
              this.scroll = Math.max(0, Math.min(this.scroll - e.delta.y, maxScroll));
              // The selection follows the wheel, so the next frame doesn't scroll back to it.
              while (this.at < choices.length - 1 && tops[rows.indexOf(choices[this.at])] < this.scroll) this.at++;
              while (this.at > 0 && tops[rows.indexOf(choices[this.at])] + (H[choices[this.at].kind] ?? 32) > this.scroll + height) this.at--;
              cx.notify();
            }))
          .children(rows.map((r, i) => (visible(i) ? place(row(r), i) : null)).filter(Boolean)),
      );
  }
}

for (const name of ["init", "render", "onKey", "go", "refresh"]) {
  SpaceFinder.prototype[name] = guard(name, SpaceFinder.prototype[name]);
}
