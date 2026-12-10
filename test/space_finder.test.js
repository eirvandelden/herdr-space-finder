import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addSpace, open, reset, selected, tabNames, headers } from "./helpers.js";

beforeEach(reset);

function threeSpaces({ blocked }) {
  addSpace("s1", "dotfiles", { tabs: [["main", "working"], ["notes"]] });
  addSpace("s2", "space-finder", { active: true, tabs: [["claude", blocked ? "blocked" : "idle", { active: true }], ["main", "done"]] });
  addSpace("s3", "journal", { tabs: [["shell"]] });
}

test("opens on the blocked filter with the cursor on the blocked tab", async () => {
  threeSpaces({ blocked: true });
  const { finder } = await open();
  assert.equal(finder.mode, "filter");
  assert.equal(finder.filter, "blocked");
  assert.deepEqual(headers(finder), ["space-finder"]);
  assert.deepEqual(tabNames(finder), ["claude"]);
  assert.equal(selected(finder).ctx.name, "claude");
});

test("opens on all with the cursor on the current tab when nothing is blocked", async () => {
  threeSpaces({ blocked: false });
  const { finder } = await open();
  assert.equal(finder.filter, "all");
  assert.deepEqual(tabNames(finder).sort(), ["claude", "main", "main", "notes"]);
  assert.equal(selected(finder).ctx.name, "claude");
  assert.equal(selected(finder).w.name, "space-finder");
});

import { press, key, fakeCx, fixture, calls, renderTexts, gitAnswer, cached, placeKey, shape } from "./helpers.js";
import SpaceFinder from "../mods/space-finder/main.js";

function statuses() {
  addSpace("s1", "alpha", { tabs: [["a-blocked", "blocked"], ["a-done", "done"], ["a-idle", "idle"]] });
  addSpace("s2", "beta", { tabs: [["b-blocked", "blocked"], ["b-working", "working"], ["b-plain"]] });
}

test("each filter key shows only tabs of its status", async () => {
  statuses();
  const { finder, cx } = await open();
  for (const [letter, expected] of [["d", ["a-done"]], ["w", ["b-working"]], ["i", ["a-idle"]], ["b", ["a-blocked", "b-blocked"]]]) {
    press(finder, cx, letter);
    assert.deepEqual(tabNames(finder), expected, letter);
  }
  press(finder, cx, "a");
  assert.equal(tabNames(finder).length, 6);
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
  assert.deepEqual(tabNames(finder), ["sfm", "main"]);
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

test("a status filter applies on top of the query", async () => {
  addSpace("s1", "alpha", { tabs: [["x", "blocked", { agents: ["claude"] }], ["z", "done", { agents: ["claude"] }]] });
  addSpace("s2", "beta", { tabs: [["y", "blocked", { agents: ["codex"] }]] });
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.input.type("claude", cx);
  press(finder, cx, "escape");
  assert.deepEqual(tabNames(finder), ["x"]);
  press(finder, cx, "a");
  assert.deepEqual(tabNames(finder), ["x", "z"]);
  press(finder, cx, "d");
  assert.deepEqual(tabNames(finder), ["z"]);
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
  addSpace("s1", "dotfiles", { tabs: [["main", "working"]] });
  addSpace("s2", "journal", { tabs: [["shell", "working"]] });
  addSpace("s3", "dotfiles-wt", { tabs: [["wt", blocked ? "blocked" : "working"]] });
  gitAnswer({ cwd: "/work/dotfiles" });
  gitAnswer({ cwd: "/work/journal" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/dotfiles/.git" });
}

test("a worktree space nests under its main checkout", async () => {
  worktreePair();
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:dotfiles", "  main", "1:dotfiles-wt", "  wt", "0:journal", "  shell"]);
  assert.equal(finder.rows().find((r) => r.kind === "head" && r.depth === 1).tree, "└─");
});

test("a main checkout without matches shows dimmed above a matching worktree", async () => {
  worktreePair({ blocked: true });
  const { finder } = await open();
  assert.equal(finder.filter, "blocked");
  assert.deepEqual(shape(finder), ["0:dotfiles (dim)", "1:dotfiles-wt", "  wt"]);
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
  assert.deepEqual(shape(finder), ["0:app", "  local", "0:app-remote", "  remote", "1:app-remote-wt", "  wt"]);
  const asked = calls.exec.filter((c) => c.on === "mini").map((c) => c.cwd);
  assert.deepEqual(asked, ["/srv/app", "/srv/app-wt"]);
});

test("an unreachable machine shows its spaces flat without a cached answer", async () => {
  addSpace("r1", "app-remote", { machine: "mini", folder: "/srv/app", tabs: [["remote", "working"]] });
  addSpace("r2", "app-remote-wt", { machine: "mini", folder: "/srv/app-wt", tabs: [["wt", "working"]] });
  fixture.git["mini|/srv/app"] = "reject";
  fixture.git["mini|/srv/app-wt"] = "reject";
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:app-remote", "  remote", "0:app-remote-wt", "  wt"]);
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
  assert.deepEqual(shape(finder).slice(0, 4), ["0:dotfiles", "  main", "1:dotfiles-wt", "  wt"]);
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
  assert.deepEqual(tabNames(finder), ["work"]);
  const earlier = finder.rows().find((r) => r.kind === "earlier");
  assert.equal(earlier.count, 3);
  assert.ok(renderTexts(finder).some((t) => t.startsWith("earlier: 3 quiet spaces")));
  press(finder, cx, "down");
  press(finder, cx, "enter");
  assert.deepEqual(tabNames(finder), ["work", "q1-tab", "q2-tab", "q3-tab"]);
  assert.deepEqual(calls.closeOverlay, []);
  press(finder, cx, "enter");
  assert.deepEqual(tabNames(finder), ["work"]);
  press(finder, cx, "/");
  finder.input.type("q2", cx);
  assert.deepEqual(tabNames(finder), ["q2-tab"]);
});

test("matches tags each match with its group", async () => {
  statuses();
  const { finder, cx } = await open();
  press(finder, cx, "a");
  const { found } = finder.matches("");
  assert.equal(found.length, 2);
  assert.ok(found.flatMap((f) => f.ctxs).every((c) => c.group === "filter"));
});

test("matches counts matches before the group", async () => {
  statuses();
  const { finder } = await open();
  const { found, counts } = finder.matches("");
  assert.deepEqual(counts, { all: 6, blocked: 2, done: 1, working: 1, idle: 1 });
  assert.deepEqual(found.map((f) => f.ctxs.length), [1, 1]);
});
