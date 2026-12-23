import { fixture, calls, reset } from "./stubs/herdr.js";
import SpaceFinder, { pickable } from "../mods/space-finder/main.js";

export { fixture, calls, reset };

const RANK = ["blocked", "done", "working", "idle"];
const urgent = (statuses) => RANK.find((s) => statuses.includes(s)) ?? null;

/** Adds a space to the fixture. `tabs`: [name, status?, { active?, agents?: [program], terminals?: [id],
 *  named?: false (the host names the tab by its position), lead?: { program, title } (the lead pane) }?] */
export function addSpace(id, name, { machine = null, folder = `/work/${name}`, active = false, tabs = [], cwd } = {}) {
  const built = tabs.map(([tabName, status = null, opts = {}], i) => ({
    id: `${id}-t${i + 1}`,
    index: i + 1,
    name: opts.named === false ? String(i + 1) : tabName,
    named: opts.named ?? true,
    active: opts.active ?? false,
    status,
    panes: 1,
    zoomed: false,
    settled: false,
    settled_at: null,
    changed_at: null,
    working_since: null,
  }));
  fixture.spaces.push({
    id,
    index: fixture.spaces.length,
    name,
    named: true,
    folder,
    machine,
    branch: null,
    active,
    status: urgent(built.map((t) => t.status)),
    tabs: built,
  });
  built.forEach((tab, i) => {
    const [, status, opts = {}] = tabs[i];
    for (const program of opts.agents ?? (status ? ["claude"] : [])) {
      fixture.agents.push({
        address: `${tab.id}-${program}`,
        pane: `${tab.id}-p`,
        space: id,
        space_name: name,
        tab: tab.id,
        tab_index: tab.index,
        tab_name: tab.name,
        status,
        app: program,
        program: opts.lead?.program ?? { key: program, name: program, agent: true, shell: false },
        title: opts.lead?.title ?? "",
        pane_name: null,
        seq: 0,
        pinned: false,
        focused: false,
      });
    }
  });
  fixture.panes.push({ tab: `${id}-t1`, cwd: cwd ?? folder });
  built.forEach((tab, i) => {
    const lead = tabs[i][2]?.lead;
    if (!lead) return;
    const { program, title } = lead;
    if (i === 0) Object.assign(fixture.panes.at(-1), { pane: `${tab.id}-p`, program, title });
    else fixture.panes.push({ pane: `${tab.id}-p`, tab: tab.id, cwd: cwd ?? folder, program, title });
  });
  built.forEach((tab, i) => {
    for (const address of tabs[i][2]?.terminals ?? []) {
      fixture.panes.push({ pane: `p-${address}`, tab: tab.id, terminal: address, cwd: cwd ?? folder });
      fixture.terminals.push({ address, parent: null, state: "live" });
    }
  });
  return fixture.spaces.at(-1);
}

/** Adds a terminal without a pane, such as a sub-agent, started by `parent`. */
export function addSubAgent(address, parent, state = "live") {
  fixture.terminals.push({ address, parent, state });
}

/** A fake Context: spawn runs the async function, everything else only counts. */
export function fakeCx() {
  const cx = {
    notified: 0,
    stopped: 0,
    notify: () => (cx.notified += 1),
    stop_propagation: () => (cx.stopped += 1),
    timer: { after: () => {} },
    focus_handle: () => ({ focused: false, focus() { this.focused = true; } }),
    spawn: (fn) => fn(cx),
  };
  return cx;
}

/** Waits for the background work (hc, git queues) that init and refresh start. */
export const settle = () => new Promise((resolve) => setImmediate(resolve));

/** Builds a finder as herdr-app would: init, then one render. */
export async function open() {
  const cx = fakeCx();
  const finder = new SpaceFinder();
  finder.init({}, cx);
  await settle();
  finder.render();
  return { finder, cx };
}

export const key = (name, extra = {}) => ({ key: name, keystroke: name, modifiers: { control: false, ...extra } });

/** Sends one key to the finder, then renders as the host would. */
export function press(finder, cx, name, extra) {
  finder.onKey(key(name, extra), cx);
  finder.render();
}

/** The row the cursor rests on, after a render. */
export const selected = (finder) => pickable(finder.rows())[finder.at];

/** Tab labels shown, in order. */
export const labels = (finder) => finder.rows().filter((r) => r.kind === "ctx").map((r) => r.label);

/** Space names shown as headers, in order. */
export const headers = (finder) => finder.rows().filter((r) => r.kind === "head").map((r) => r.w.name);

/** Every string a render put in the element tree, in order. */
export function texts(node) {
  if (typeof node === "string") return [node];
  if (!node || typeof node !== "object" || !node.$children) return [];
  return node.$children.flatMap(texts);
}

export const renderTexts = (finder) => texts(finder.render());

/** Registers what `git rev-parse` answers for a place. `top` defaults to the place itself. */
export function gitAnswer({ cwd, machine = null, top = cwd, common = `${top}/.git` }) {
  fixture.git[`${machine ?? ""}|${cwd}`] = { stdout: `${top}\n${common}\n` };
}

/** The cache key of a place, as the finder writes it. */
export const placeKey = (cwd, machine = null) => JSON.stringify([machine, cwd]);

/** The cached answer of a main checkout or worktree, as the finder stores it. */
export const cached = (cwd, common, machine = null) => ({
  [placeKey(cwd, machine)]: { repo: JSON.stringify([machine, common]), linked: common !== `${cwd}/.git` },
});

/** Replaces shared `space-folders` with a new object that holds one more machine entry (null: this computer). */
export function addFolders(machine, list, of = {}) {
  fixture.shared["space-folders"] = { ...(fixture.shared["space-folders"] ?? {}), [machine ?? ""]: { list, of, at: 1 } };
}

/** The breadcrumb text of a collapsed row, as `lead()` builds it. */
export const breadcrumb = (c) =>
  [...(c.folder ? [c.folder.machine ? `${c.folder.f.name} · ${c.folder.machine}` : c.folder.f.name] : []), ...c.crumb].join(" › ");

/** Head rows as "<depth>:<name>", folder rows as "F:<label>", collapsed rows as "<depth>:<breadcrumb> · <label>", for reading a tree at a glance. */
export const shape = (finder) =>
  finder
    .rows()
    .filter((r) => r.kind === "head" || r.kind === "ctx" || r.kind === "folder")
    .map((r) => {
      if (r.kind === "folder") return `F:${r.f.name}${r.machine ? ` · ${r.machine}` : ""}`;
      if (r.kind === "head") return `${r.depth}:${r.w.name}${r.dim ? " (dim)" : ""}`;
      return r.collapsed ? `${r.depth}:${breadcrumb(r.collapsed)} · ${r.label}` : `  ${r.label}`;
    });
