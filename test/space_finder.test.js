import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addSpace, addSubAgent, open, reset, selected, labels, headers } from "./helpers.js";

beforeEach(reset);

function threeSpaces({ blocked, done = true }) {
  addSpace("s1", "dotfiles", { tabs: [["main", "working"], ["notes"]] });
  addSpace("s2", "space-finder", { active: true, tabs: [["claude", blocked ? "blocked" : "idle", { active: true }], ["main", done ? "done" : null]] });
  addSpace("s3", "journal", { tabs: [["shell"]] });
}

test("opens on the blocked filter with the cursor on the blocked tab", async () => {
  threeSpaces({ blocked: true });
  const { finder } = await open();
  assert.equal(finder.mode, "filter");
  assert.equal(finder.filter, "blocked");
  assert.deepEqual(headers(finder), []);
  assert.deepEqual(labels(finder), ["claude"]);
  assert.equal(selected(finder).ctx.name, "claude");
  assert.ok(!finder.rows().some((r) => r.kind === "divider"));
});

test("opens on the done filter with the cursor on the first done tab when nothing is blocked", async () => {
  threeSpaces({ blocked: false });
  const { finder } = await open();
  assert.equal(finder.filter, "done");
  assert.deepEqual(labels(finder), ["main"]);
  assert.equal(selected(finder).w.name, "space-finder");
  assert.equal(selected(finder).ctx.name, "main");
});

test("opens on done with the cursor on the current tab when it is done", async () => {
  addSpace("s1", "dotfiles", { tabs: [["early", "done"]] });
  addSpace("s2", "space-finder", { active: true, tabs: [["claude", "done", { active: true }]] });
  const { finder } = await open();
  assert.equal(finder.filter, "done");
  assert.equal(selected(finder).ctx.name, "claude");
});

test("a done tab on another machine opens on done", async () => {
  addSpace("s1", "alpha", { tabs: [["here", "working"]] });
  addSpace("s2", "remote", { machine: "vps", tabs: [["far", "done"]] });
  const { finder } = await open();
  assert.equal(finder.filter, "done");
  assert.deepEqual(labels(finder), ["far"]);
});

test("opens on all with the cursor on the current tab when nothing is blocked or done", async () => {
  threeSpaces({ blocked: false, done: false });
  const { finder } = await open();
  assert.equal(finder.filter, "all");
  assert.deepEqual(labels(finder).sort(), ["claude", "main", "main", "notes"]);
  assert.equal(selected(finder).ctx.name, "claude");
  assert.equal(selected(finder).w.name, "space-finder");
});

import { press, key, fakeCx, fixture, calls, renderTexts, gitAnswer, cached, placeKey, shape } from "./helpers.js";
import SpaceFinder, { score } from "../mods/space-finder/main.js";

function statuses() {
  addSpace("s1", "alpha", { tabs: [["a-blocked", "blocked"], ["a-done", "done"], ["a-idle", "idle"]] });
  addSpace("s2", "beta", { tabs: [["b-blocked", "blocked"], ["b-working", "working"], ["b-plain"]] });
}

test("each filter key shows only tabs of its status", async () => {
  statuses();
  const { finder, cx } = await open();
  for (const [letter, expected] of [["d", ["a-done"]], ["w", ["b-working"]], ["i", ["a-idle"]], ["b", ["a-blocked", "b-blocked"]]]) {
    press(finder, cx, letter);
    assert.deepEqual(labels(finder), expected, letter);
  }
  press(finder, cx, "a");
  assert.equal(labels(finder).length, 6);
});

test("chips show the count per filter", async () => {
  statuses();
  const { finder } = await open();
  assert.deepEqual(finder.rows().counts, { all: 6, blocked: 2, done: 1, working: 1, idle: 1 });
  const text = renderTexts(finder);
  for (const chip of ["b blocked 2", "d done 1", "w working 1", "i idle 1", "a all 6"]) assert.ok(text.includes(chip), chip);
});

test("search finds a tab by subsequence and ranks the closest first", async () => {
  addSpace("s1", "space-finder", { tabs: [["main", "idle"]] });
  addSpace("s2", "other", { tabs: [["sfm", "idle"]] });
  addSpace("s3", "journal", { tabs: [["shell", "idle"]] });
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.input.type("sfm", cx);
  assert.deepEqual(labels(finder), ["sfm", "main"]);
  assert.equal(selected(finder).ctx.name, "sfm");
});

test("esc leaves search keeping the query, then closes", async () => {
  statuses();
  const { finder, cx } = await open();
  press(finder, cx, "/");
  assert.equal(finder.mode, "search");
  finder.input.type("a/b", cx);
  assert.equal(finder.query, "a/b");
  assert.equal(finder.mode, "search");
  press(finder, cx, "escape");
  assert.equal(finder.mode, "filter");
  assert.equal(finder.query, "a/b");
  assert.deepEqual(calls.closeOverlay, []);
  assert.ok(cx.stopped > 0);
  press(finder, cx, "escape");
  assert.deepEqual(calls.closeOverlay, ["overlay-1"]);
});

test("a status filter groups the matches of a query", async () => {
  addSpace("s1", "alpha", { tabs: [["x", "blocked", { agents: ["claude"] }], ["z", "done", { agents: ["claude"] }]] });
  addSpace("s2", "beta", { tabs: [["y", "blocked", { agents: ["codex"] }]] });
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.input.type("claude", cx);
  press(finder, cx, "escape");
  assert.deepEqual(labels(finder), ["x", "z"]);
  assert.equal(finder.rows().find((r) => r.kind === "divider").count, 1);
  press(finder, cx, "a");
  assert.deepEqual(labels(finder), ["x", "z"]);
  assert.ok(!finder.rows().some((r) => r.kind === "divider"));
  press(finder, cx, "d");
  assert.deepEqual(labels(finder), ["z", "x"]);
});

test("letters type into the query in search mode", async () => {
  statuses();
  const { finder, cx } = await open();
  const before = finder.filter;
  press(finder, cx, "/");
  const stopped = cx.stopped;
  finder.onKey(key("d"), cx);
  assert.equal(finder.filter, before);
  assert.equal(cx.stopped, stopped);
  finder.input.type("d", cx);
  assert.equal(finder.query, "d");
  assert.equal(finder.filter, before);
});

function worktreePair({ blocked } = {}) {
  addSpace("s1", "dotfiles", { tabs: [["main", "working"], ["main2", "working"]] });
  addSpace("s2", "journal", { tabs: [["shell", "working"]] });
  addSpace("s3", "dotfiles-wt", { tabs: [["wt", blocked ? "blocked" : "working"], ["wt2", blocked ? "blocked" : "working"]] });
  gitAnswer({ cwd: "/work/dotfiles" });
  gitAnswer({ cwd: "/work/journal" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/dotfiles/.git" });
}

test("a worktree space nests under its main checkout", async () => {
  worktreePair();
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:dotfiles", "  main", "  main2", "1:dotfiles-wt", "  wt", "  wt2", "0:journal · shell"]);
  assert.equal(finder.rows().find((r) => r.kind === "head" && r.depth === 1).tree, "└─");
});

test("a main checkout without matches shows dimmed above a matching worktree", async () => {
  worktreePair({ blocked: true });
  const { finder } = await open();
  assert.equal(finder.filter, "blocked");
  assert.deepEqual(shape(finder), ["0:dotfiles (dim)", "1:dotfiles-wt", "  wt", "  wt2"]);
  assert.equal(selected(finder).ctx.name, "wt");
});

test("remote worktrees nest on their machine", async () => {
  addSpace("l1", "app", { folder: "/srv/app", tabs: [["local", "working"]] });
  addSpace("r1", "app-remote", { machine: "mini", folder: "/srv/app", tabs: [["remote", "working"]] });
  addSpace("r2", "app-remote-wt", { machine: "mini", folder: "/srv/app-wt", tabs: [["wt", "working"]] });
  gitAnswer({ cwd: "/srv/app" });
  gitAnswer({ cwd: "/srv/app", machine: "mini" });
  gitAnswer({ cwd: "/srv/app-wt", machine: "mini", common: "/srv/app/.git" });
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:app · local", "0:app-remote · remote", "1:app-remote-wt · wt"]);
  const asked = calls.exec.filter((c) => c.on === "mini").map((c) => c.cwd);
  assert.deepEqual(asked, ["/srv/app", "/srv/app-wt"]);
});

test("an unreachable machine shows its spaces flat without a cached answer", async () => {
  addSpace("r1", "app-remote", { machine: "mini", folder: "/srv/app", tabs: [["remote", "working"]] });
  addSpace("r2", "app-remote-wt", { machine: "mini", folder: "/srv/app-wt", tabs: [["wt", "working"]] });
  fixture.git["mini|/srv/app"] = "reject";
  fixture.git["mini|/srv/app-wt"] = "reject";
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:app-remote · remote", "0:app-remote-wt · wt"]);
});

test("a second opening nests from the shared cache before git answers", async () => {
  worktreePair();
  fixture.shared["space-finder.git"] = {
    ...cached("/work/dotfiles", "/work/dotfiles/.git"),
    ...cached("/work/dotfiles-wt", "/work/dotfiles/.git"),
  };
  for (const k of Object.keys(fixture.git)) fixture.git[k] = "hang";
  const cx = fakeCx();
  const finder = new SpaceFinder();
  finder.init({}, cx);
  assert.deepEqual(shape(finder).slice(0, 6), ["0:dotfiles", "  main", "  main2", "1:dotfiles-wt", "  wt", "  wt2"]);
});

test("a changed git answer does not move rows while open", async () => {
  worktreePair();
  const { finder, cx } = await open();
  const before = shape(finder);
  gitAnswer({ cwd: "/work/dotfiles-wt" }); // now a main checkout of its own
  await finder.refresh(cx);
  assert.deepEqual(shape(finder), before);
  assert.equal(fixture.shared["space-finder.git"][placeKey("/work/dotfiles-wt")].linked, false);
});

test("a rejected or timed-out git call keeps the cached answer", async () => {
  worktreePair();
  const { finder, cx } = await open();
  const before = shape(finder);
  const written = calls.setShared.length;
  fixture.git["|/work/dotfiles-wt"] = "reject";
  fixture.git["|/work/dotfiles"] = { code: 124, stdout: "", stderr: "timed out" };
  fixture.git["|/work/journal"] = "reject";
  await finder.refresh(cx);
  assert.equal(calls.setShared.length, written);
  assert.deepEqual(shape(finder), before);
  assert.ok(calls.exec.every((c) => c.timeout === 5000));
});

test("the shared git cache drops places of closed spaces", async () => {
  worktreePair();
  fixture.shared["space-finder.git"] = cached("/work/gone", "/work/gone/.git");
  await open();
  const keys = Object.keys(fixture.shared["space-finder.git"]);
  assert.ok(!keys.includes(placeKey("/work/gone")));
  assert.ok(keys.includes(placeKey("/work/dotfiles")));
});

test("enter goes to the tab", async () => {
  statuses();
  const { finder, cx } = await open();
  press(finder, cx, "enter");
  assert.deepEqual(calls.run.at(-1), ["tab.select", { id: "s1-t1" }]);
  assert.ok(!calls.run.some(([name]) => name === "pane.focus"));
  assert.deepEqual(calls.closeOverlay, ["overlay-1"]);
});

test("ctrl-d closes the selected tab", async () => {
  statuses();
  const { finder, cx } = await open();
  press(finder, cx, "down");
  press(finder, cx, "d", { control: true });
  assert.deepEqual(calls.run.at(-1), ["tab.close", { id: "s2-t1" }]);
  assert.deepEqual(calls.closeOverlay, ["overlay-1"]);
  assert.equal(finder.filter, "blocked");
});

test("an empty filter says so and keeps the new rows", async () => {
  addSpace("s1", "alpha", { tabs: [["a", "blocked"]] });
  const { finder, cx } = await open();
  press(finder, cx, "d");
  const kinds = finder.rows().map((r) => r.kind);
  assert.deepEqual(kinds, ["none", "new", "space"]);
  assert.ok(renderTexts(finder).includes("No done tabs"));
  press(finder, cx, "b");
  fixture.spaces[0].tabs[0].status = null;
  fixture.spaces[0].status = null;
  fixture.agents.length = 0;
  press(finder, cx, "b");
  assert.ok(renderTexts(finder).includes("No blocked tabs"));
  assert.deepEqual(finder.rows().map((r) => r.kind).slice(-2), ["new", "space"]);
  press(finder, cx, "enter");
  assert.deepEqual(calls.run.at(-1), ["tab.new", undefined]);
});

test("quiet spaces fold under earlier and show while searching", async () => {
  addSpace("s1", "busy", { tabs: [["work", "working"]] });
  for (const name of ["q1", "q2", "q3"]) addSpace(name, name, { tabs: [[`${name}-tab`]] });
  const { finder, cx } = await open();
  assert.deepEqual(labels(finder), ["work"]);
  const earlier = finder.rows().find((r) => r.kind === "earlier");
  assert.equal(earlier.count, 3);
  assert.ok(renderTexts(finder).some((t) => t.startsWith("earlier: 3 quiet spaces")));
  press(finder, cx, "down");
  press(finder, cx, "enter");
  assert.deepEqual(labels(finder), ["work", "q1-tab", "q2-tab", "q3-tab"]);
  assert.deepEqual(calls.closeOverlay, []);
  press(finder, cx, "enter");
  assert.deepEqual(labels(finder), ["work"]);
  press(finder, cx, "/");
  finder.input.type("q2", cx);
  assert.deepEqual(labels(finder), ["q2-tab"]);
});

test("matches tags each match with its group", async () => {
  statuses();
  const { finder } = await open();
  assert.equal(finder.filter, "blocked");
  const { found } = finder.matches("b");
  const tags = Object.fromEntries(found.flatMap((f) => f.ctxs).map((c) => [c.ctx.name, c.group]));
  assert.deepEqual(tags, { "a-blocked": "filter", "b-blocked": "filter", "b-working": "other", "b-plain": "other" });
});

test("matches counts matches before the group", async () => {
  statuses();
  const { finder } = await open();
  const { found, counts } = finder.matches("");
  assert.deepEqual(counts, { all: 6, blocked: 2, done: 1, working: 1, idle: 1 });
  assert.deepEqual(found.map((f) => f.ctxs.length), [1, 1]);
});

/** Types a query in search mode, then Esc back to filter mode. */
function search(finder, cx, query) {
  press(finder, cx, "/");
  finder.input.type(query, cx);
  press(finder, cx, "escape");
}

const LABEL = {
  head: (r) => `head:${r.w.name}`,
  ctx: (r) => `ctx:${r.ctx.name}`,
  divider: (r) => `divider:${r.count}`,
  none: () => "none",
};

/** Rows as "head:<name>", "ctx:<tab>", "divider:<n>" and "none", for reading both groups at a glance. */
const layout = (finder) => finder.rows().filter((r) => r.kind in LABEL).map((r) => LABEL[r.kind](r));

function chkSpaces() {
  addSpace("s1", "alpha", { tabs: [["checkout-fix", "blocked"]] });
  addSpace("s2", "beta", { tabs: [["chk-notes"], ["checkout", "idle"]] });
  addSpace("s3", "journal", { tabs: [["shell", "idle"]] });
}

test("a query shows tabs outside the filter below a divider", async () => {
  chkSpaces();
  const { finder, cx } = await open();
  assert.equal(finder.filter, "blocked");
  search(finder, cx, "chk");
  assert.equal(finder.mode, "filter");
  assert.deepEqual(layout(finder), ["ctx:checkout-fix", "divider:2", "head:beta", "ctx:chk-notes", "ctx:checkout"]);
  press(finder, cx, "a");
  assert.deepEqual(layout(finder), ["head:beta", "ctx:chk-notes", "ctx:checkout", "ctx:checkout-fix"]);
  press(finder, cx, "d");
  assert.deepEqual(layout(finder), ["divider:3", "head:beta", "ctx:chk-notes", "ctx:checkout", "ctx:checkout-fix"]);
  press(finder, cx, "b");
  assert.equal(layout(finder)[1], "divider:2");
});

test("an empty filter group starts with the divider", async () => {
  addSpace("s1", "alpha", { tabs: [["checkout-fix", "idle"]] });
  addSpace("s2", "beta", { tabs: [["chk-notes"], ["checkout", "idle"]] });
  addSpace("s3", "journal", { tabs: [["shell", "blocked"]] });
  const { finder, cx } = await open();
  assert.equal(finder.filter, "blocked");
  search(finder, cx, "chk");
  const rows = finder.rows();
  assert.equal(layout(finder)[0], "divider:3");
  assert.equal(rows[0].kind, "divider");
  assert.ok(!rows.some((r) => r.kind === "none"));
  assert.equal(selected(finder).kind, "ctx");
  press(finder, cx, "enter");
  assert.equal(calls.run.at(-1)[0], "tab.select");
  assert.equal(calls.run.at(-1)[1].id, rows.find((r) => r.kind === "ctx").ctx.id);
});

test("the all filter never shows a divider", async () => {
  chkSpaces();
  const { finder, cx } = await open();
  press(finder, cx, "a");
  search(finder, cx, "chk");
  assert.ok(!finder.rows().some((r) => r.kind === "divider"));
  assert.deepEqual(labels(finder), ["chk-notes", "checkout", "checkout-fix"]);
});

test("nothing matches says No tabs match and shows no divider", async () => {
  chkSpaces();
  const { finder, cx } = await open();
  search(finder, cx, "zzz");
  assert.deepEqual(finder.rows().map((r) => r.kind), ["none", "new", "space"]);
  assert.ok(renderTexts(finder).includes("No tabs match"));
});

test("a space with matches in both groups shows its head in each", async () => {
  addSpace("s1", "space-finder", { tabs: [["checkout-a", "blocked"], ["checkout-c", "blocked"], ["checkout-b", "idle"], ["checkout-d", "idle"]] });
  const { finder, cx } = await open();
  search(finder, cx, "checkout");
  assert.deepEqual(layout(finder), ["head:space-finder", "ctx:checkout-a", "ctx:checkout-c", "divider:2", "head:space-finder", "ctx:checkout-b", "ctx:checkout-d"]);
});

test("a worktree space nests inside the other-filter group", async () => {
  addSpace("s1", "dotfiles", { tabs: [["main", "working"]] });
  addSpace("s2", "dotfiles-wt", { tabs: [["wt", "blocked"], ["wt2", "blocked"]] });
  gitAnswer({ cwd: "/work/dotfiles" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/dotfiles/.git" });
  const { finder, cx } = await open();
  press(finder, cx, "w");
  search(finder, cx, "dotfiles");
  assert.deepEqual(shape(finder), ["0:dotfiles · main", "0:dotfiles (dim)", "1:dotfiles-wt", "  wt", "  wt2"]);
  assert.deepEqual(layout(finder), ["ctx:main", "divider:2", "head:dotfiles", "head:dotfiles-wt", "ctx:wt", "ctx:wt2"]);
});

test("the divider renders its count and Up and Down skip it", async () => {
  chkSpaces();
  const { finder, cx } = await open();
  search(finder, cx, "chk");
  assert.ok(renderTexts(finder).includes("in other filters: 2"));
  assert.equal(selected(finder).ctx.name, "checkout-fix");
  press(finder, cx, "down");
  assert.equal(selected(finder).ctx.name, "chk-notes");
  press(finder, cx, "up");
  assert.equal(selected(finder).ctx.name, "checkout-fix");
  for (let i = 0; i < 6; i++) {
    press(finder, cx, "down");
    assert.notEqual(selected(finder).kind, "divider");
  }
});

test("chip counts stay the same with a query and a filter", async () => {
  chkSpaces();
  const { finder, cx } = await open();
  search(finder, cx, "chk");
  const blocked = finder.rows().counts;
  assert.deepEqual(blocked, { all: 3, blocked: 1, done: 0, working: 0, idle: 1 });
  for (const letter of ["d", "w", "i", "a"]) {
    press(finder, cx, letter);
    assert.deepEqual(finder.rows().counts, blocked, letter);
  }
});

/** The tab labels a query shows, in row order. */
function found(finder, cx, query) {
  search(finder, cx, query);
  return labels(finder);
}

function idSpaces() {
  addSpace("s1", "alpha", { tabs: [["t117-notes"], ["build", null, { terminals: ["t117"] }]] });
  addSpace("s2", "beta", { tabs: [["eleven-y", null, { terminals: ["t11y"] }], ["eleven", null, { terminals: ["t11"] }], ["other"]] });
}

test("typing a terminal id puts its tab above fuzzy matches", async () => {
  idSpaces();
  const { finder, cx } = await open();
  assert.ok(score("t117", "alpha t117-notes") > 0);
  assert.deepEqual(found(finder, cx, "t117"), ["build", "t117-notes"]);
});

test("a terminal id prefix lists its tabs, the exact id first", async () => {
  addSpace("s1", "alpha", { tabs: [["a", null, { terminals: ["t117"] }], ["b", null, { terminals: ["t11y"] }], ["c", null, { terminals: ["t11"] }], ["t11-x"]] });
  const { finder, cx } = await open();
  assert.deepEqual(found(finder, cx, "t11"), ["c", "a", "b", "t11-x"]);
});

test("a query without t and a digit never matches a terminal id", async () => {
  addSpace("s1", "alpha", { tabs: [["tests"], ["tab", null, { terminals: ["t117"] }], ["plain"]] });
  const { finder, cx } = await open();
  assert.deepEqual(found(finder, cx, "te"), ["tests"]);
  assert.deepEqual(found(finder, cx, "t").sort(), ["tab", "tests"]);
  assert.ok(finder.rows().filter((r) => r.kind === "ctx").every((r) => r.hits.length === 0));
});

test("t5 does not match a tab through its terminal ids as a subsequence", async () => {
  addSpace("s1", "alpha", { tabs: [["build", null, { terminals: ["t117", "t25"] }]] });
  const { finder, cx } = await open();
  assert.deepEqual(found(finder, cx, "t5"), []);
});

test("a sub-agent id finds the tab of its parent pane", async () => {
  addSpace("s1", "alpha", { tabs: [["build", null, { terminals: ["t117"] }], ["other"]] });
  addSubAgent("t2a3", "t117");
  const { finder, cx } = await open();
  assert.deepEqual(found(finder, cx, "t2a3"), ["build"]);
});

test("matches reads the terminal list once", async () => {
  addSpace("s1", "alpha", { tabs: [["build", null, { terminals: ["t117"] }]] });
  addSubAgent("t2a3", "t117");
  const { finder } = await open();
  const list = fixture.terminals;
  let reads = 0;
  Object.defineProperty(fixture, "terminals", { configurable: true, enumerable: true, get: () => (reads++, list) });
  try {
    finder.matches("t117");
  } finally {
    Object.defineProperty(fixture, "terminals", { value: list, writable: true, configurable: true, enumerable: true });
  }
  assert.equal(reads, 1);
});

test("a remote terminal id matches with and without its machine", async () => {
  addSpace("s1", "alpha", { tabs: [["local", null, { terminals: ["t51"] }]] });
  addSpace("s2", "remote", { machine: "vps", tabs: [["far", null, { terminals: ["vps/t51"] }]] });
  const { finder, cx } = await open();
  assert.deepEqual(found(finder, cx, "t51").sort(), ["far", "local"]);
  assert.deepEqual(found(finder, cx, "vps/t51"), ["far"]);
  assert.deepEqual(found(finder, cx, "vps/t5"), ["far"]);
});

test("enter on a terminal id match focuses that terminal", async () => {
  addSpace("s1", "alpha", { tabs: [["build", null, { terminals: ["t116", "t117"] }]] });
  addSubAgent("t2a3", "t117");
  const { finder, cx } = await open();
  search(finder, cx, "t117");
  press(finder, cx, "enter");
  assert.deepEqual(calls.run.slice(-2), [["tab.select", { id: "s1-t1" }], ["pane.focus", { pane: "p-t117" }]]);
  calls.run = [];
  search(finder, cx, "t2a3");
  press(finder, cx, "enter");
  assert.deepEqual(calls.run.at(-1), ["pane.focus", { pane: "p-t117" }]);
});

test("enter on a fuzzy-only row selects the tab with no terminal focus", async () => {
  addSpace("s1", "alpha", { tabs: [["t117-notes"]] });
  const { finder, cx } = await open();
  search(finder, cx, "t117");
  press(finder, cx, "enter");
  assert.deepEqual(calls.run, [["tab.select", { id: "s1-t1" }]]);
});

test("a tab row shows its terminal ids and brightens the matched ones", async () => {
  addSpace("s1", "alpha", { tabs: [["build", "idle", { terminals: ["t117"] }]] });
  addSubAgent("t2a3", "t117");
  const { finder, cx } = await open();
  assert.ok(renderTexts(finder).join("|").includes("t117| · |t2a3"));
  search(finder, cx, "t117");
  const colors = {};
  const walk = (n) => {
    if (!n || typeof n !== "object" || !n.$children) return;
    const color = n.$calls.find(([name]) => name === "text_color")?.[1][0];
    for (const c of n.$children) if (typeof c === "string" && /^t\d/.test(c)) colors[c] = color;
    n.$children.forEach(walk);
  };
  walk(finder.render());
  assert.equal(colors.t117, "#foreground");
  assert.equal(colors.t2a3, "#dim");
});

test("a terminal id match outside the filter shows below the divider", async () => {
  addSpace("s1", "alpha", { tabs: [["fix", "blocked"], ["build", "idle", { terminals: ["t117"] }]] });
  const { finder, cx } = await open();
  assert.equal(finder.filter, "blocked");
  search(finder, cx, "t117");
  assert.deepEqual(layout(finder), ["divider:1", "ctx:build"]);
  assert.equal(finder.rows().counts.idle, 1);
  assert.equal(finder.rows().counts.all, 1);
});

test("a terminal id in a worktree space ranks its whole tree first", async () => {
  addSpace("s1", "dotfiles", { tabs: [["main"]] });
  addSpace("s2", "journal", { tabs: [["t117-notes"]] });
  addSpace("s3", "dotfiles-wt", { tabs: [["feature", null, { terminals: ["t117"] }]], cwd: "/work/dotfiles-wt" });
  gitAnswer({ cwd: "/work/dotfiles" });
  gitAnswer({ cwd: "/work/journal" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/dotfiles/.git" });
  const { finder, cx } = await open();
  search(finder, cx, "t117");
  assert.deepEqual(layout(finder), ["ctx:feature", "ctx:t117-notes"]);
  assert.deepEqual(shape(finder), ["0:dotfiles › dotfiles-wt · feature", "0:journal · t117-notes"]);
});

const CLAUDE = { key: "claude", name: "Claude Code", agent: true, shell: false };
const ZSH = { key: "zsh", name: "zsh", agent: false, shell: true };
test("an unnamed agent tab shows its live title, not its position", async () => {
  const lead = { program: CLAUDE, title: "✳ Herdr-space-folders support" };
  addSpace("s1", "alpha", { tabs: [["main"], ["x", "idle", { named: false, lead }]] });
  const { finder } = await open();
  assert.ok(labels(finder).includes("Herdr-space-folders support"));
  const texts = renderTexts(finder);
  assert.ok(texts.includes("Herdr-space-folders support"));
  assert.ok(!texts.includes("2"));
});

test("an unnamed tab shows its program, else Terminal", async () => {
  addSpace("s1", "alpha", { tabs: [["x", "idle", { named: false, lead: { program: ZSH, title: "" } }], ["y", "idle", { named: false }]] });
  const { finder } = await open();
  assert.deepEqual(labels(finder), ["zsh", "Terminal"]);
});

test("a tab someone named keeps its name under a live title", async () => {
  addSpace("s1", "alpha", { tabs: [["notes", "idle", { lead: { program: CLAUDE, title: "Fix the build" } }]] });
  const { finder } = await open();
  assert.deepEqual(labels(finder), ["notes"]);
});

test("a tab named after its program shows the live title", async () => {
  addSpace("s1", "alpha", { tabs: [["Claude Code", "idle", { lead: { program: CLAUDE, title: "Fix the build" } }]] });
  const { finder } = await open();
  assert.deepEqual(labels(finder), ["Fix the build"]);
  assert.ok(renderTexts(finder).includes("Fix the build"));
});

test("search finds an unnamed tab by its label", async () => {
  const lead = { program: CLAUDE, title: "✳ Herdr-space-folders support" };
  addSpace("s1", "alpha", { tabs: [["main"], ["x", "idle", { named: false, lead }]] });
  const { finder, cx } = await open();
  search(finder, cx, "space-folders");
  assert.deepEqual(labels(finder), ["Herdr-space-folders support"]);
});

test("search does not match an unnamed tab by its position", async () => {
  addSpace("s1", "alpha", { tabs: [["main"], ["x", null, { named: false, lead: { program: ZSH, title: "" } }]] });
  const { finder, cx } = await open();
  search(finder, cx, "2");
  assert.deepEqual(labels(finder), []);
});

test("search still matches a given name under a live title", async () => {
  addSpace("s1", "alpha", { tabs: [["Claude Code", null, { lead: { program: CLAUDE, title: "Fix the build" } }]] });
  const { finder, cx } = await open();
  search(finder, cx, "claude");
  assert.deepEqual(labels(finder), ["Fix the build"]);
  assert.ok(renderTexts(finder).includes("Fix the build"));
});

test("a program-name label keeps the agent names on the right", async () => {
  addSpace("s1", "alpha", { tabs: [["x", "idle", { named: false, lead: { program: CLAUDE, title: "" } }]] });
  const { finder } = await open();
  assert.deepEqual(labels(finder), ["Claude Code"]);
  assert.equal(renderTexts(finder).filter((t) => t === "Claude Code").length, 2);
});

test("an abbreviation stays next to a literal match", async () => {
  addSpace("s1", "Herdr SpaceFinder", { tabs: [["main", "idle"]] });
  addSpace("s2", "other", { tabs: [["hsfm", "idle"]] });
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.input.type("hsfm", cx);
  assert.deepEqual(labels(finder), ["hsfm", "main"]);
});

test("matches reads agents and panes once", async () => {
  addSpace("s1", "alpha", { tabs: [["build", "idle"], ["test", "idle"]] });
  addSpace("s2", "beta", { tabs: [["build", "idle"]] });
  const { finder } = await open();
  const reads = { agents: 0, panes: 0 };
  const originals = {};
  for (const name of Object.keys(reads)) {
    const list = originals[name] = fixture[name];
    Object.defineProperty(fixture, name, { configurable: true, enumerable: true, get: () => (reads[name]++, list) });
  }
  try {
    finder.matches("build");
  } finally {
    for (const name of Object.keys(reads)) Object.defineProperty(fixture, name, { value: originals[name], writable: true, configurable: true, enumerable: true });
  }
  assert.deepEqual(reads, { agents: 1, panes: 1 });
});
