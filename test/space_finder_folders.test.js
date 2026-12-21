import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addSpace, addFolders, open, reset, shape, press, selected, labels, gitAnswer, fixture, renderTexts, texts } from "./helpers.js";

beforeEach(reset);

const WORK = { id: "fw", name: "Work", color: "ansi3", match: "caren, ons-client" };
const SETUP = { id: "fs", name: "MySetup", color: null, match: "dotfiles*" };

function basic() {
  addSpace("s1", "journal", { tabs: [["shell", "working"]] });
  addSpace("s2", "dotfiles", { tabs: [["main", "working"], ["main2", "working"]] });
  addSpace("s3", "caren", { tabs: [["app", "working"], ["app2", "working"]] });
  addSpace("s4", "ons-client", { tabs: [["web", "working"]] });
  addFolders(null, [WORK, SETUP]);
}

test("folder headers group trees, no-folder trees come last unindented", async () => {
  basic();
  const { finder } = await open();
  assert.deepEqual(shape(finder), [
    "F:Work", "0:caren", "  app", "  app2", "0:ons-client · web",
    "F:MySetup", "0:dotfiles", "  main", "  main2",
    "0:journal · shell",
  ]);
  const heads = finder.rows().filter((r) => r.kind === "head");
  assert.deepEqual(heads.map((r) => r.folder), [true, true]);
  assert.equal(finder.rows().find((r) => r.kind === "ctx" && r.label === "shell").folder, false);
});

test("folders follow the sidebar's list order", async () => {
  basic();
  addFolders(null, [SETUP, WORK]);
  const { finder } = await open();
  assert.deepEqual(shape(finder).filter((s) => s.startsWith("F:")), ["F:MySetup", "F:Work"]);
});

test("a folder with no tab in a group shows no header there", async () => {
  basic();
  addFolders(null, [WORK, SETUP, { id: "fh", name: "Homelab", color: null, match: "nothing" }]);
  const { finder } = await open();
  assert.ok(!shape(finder).includes("F:Homelab"));
});

test("a folder shows above and below the divider", async () => {
  addSpace("s1", "caren", { tabs: [["blocked-tab", "blocked"], ["blocked-tab2", "blocked"]] });
  addSpace("s2", "ons-client", { tabs: [["idle-tab", "idle"], ["idle-tab2", "idle"]] });
  addFolders(null, [WORK]);
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "t";
  assert.equal(finder.filter, "blocked");
  const kinds = finder.rows().filter((r) => ["folder", "divider", "ctx"].includes(r.kind)).map((r) => r.kind === "ctx" ? r.ctx.name : r.kind);
  assert.deepEqual(kinds, ["folder", "blocked-tab", "blocked-tab2", "divider", "folder", "idle-tab", "idle-tab2"]);
});

test("the opened earlier fold groups quiet trees under folder headers", async () => {
  addSpace("s1", "caren", { tabs: [["quiet"], ["quiet2"]] });
  addSpace("s2", "journal", { tabs: [["shell"]] });
  addFolders(null, [WORK]);
  const { finder } = await open();
  assert.deepEqual(shape(finder), []);
  finder.showEarlier = true;
  assert.deepEqual(shape(finder), ["F:Work", "0:caren", "  quiet", "  quiet2", "0:journal · shell"]);
});

test("a blocked tab's folder comes first on all", async () => {
  addSpace("s1", "caren", { tabs: [["app", "working"], ["app2", "working"]] });
  addSpace("s2", "dotfiles", { tabs: [["main", "blocked"], ["main2", "blocked"]] });
  addFolders(null, [WORK, SETUP]);
  const { finder, cx } = await open();
  press(finder, cx, "a");
  assert.deepEqual(shape(finder).filter((s) => s.startsWith("F:")), ["F:MySetup", "F:Work"]);
});

test("a worktree nests under its checkout inside the folder", async () => {
  addSpace("s1", "caren", { tabs: [["main", "working"], ["main2", "working"]] });
  addSpace("s2", "dotfiles-wt", { tabs: [["wt", "working"], ["wt2", "working"]] });
  gitAnswer({ cwd: "/work/caren" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/caren/.git" });
  addFolders(null, [WORK, SETUP]);
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["F:Work", "0:caren", "  main", "  main2", "1:dotfiles-wt", "  wt", "  wt2"]);
});

test("the cursor rests on the best match in no folder", async () => {
  basic();
  addSpace("s5", "caren-2", { tabs: [["j-o-u-r-n", "working"]] });
  addFolders(null, [WORK, SETUP], { s5: "fw" });
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "journ";
  finder.at = finder.home();
  assert.deepEqual(shape(finder), ["0:journal · shell", "0:Work › caren-2 · j-o-u-r-n"]);
  assert.equal(selected(finder).w.name, "journal");
});

test("a terminal id query puts its tab first under its folder", async () => {
  addSpace("s1", "journal", { tabs: [["shell", "working", { terminals: ["t5"] }]] });
  addSpace("s2", "dotfiles", { tabs: [["t117-notes", "working"]] });
  addSpace("s3", "caren", { tabs: [["app", "working", { terminals: ["t117"] }]] });
  addFolders(null, [SETUP, WORK]);
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "t117";
  finder.at = finder.home();
  assert.deepEqual(shape(finder), ["0:Work › caren · app", "0:MySetup › dotfiles · t117-notes"]);
  assert.equal(selected(finder).ctx.name, "app");
});

test("up and down skip folder headers", async () => {
  basic();
  const { finder, cx } = await open();
  for (let i = 0; i < 12; i++) {
    press(finder, cx, i % 2 ? "up" : "down");
    assert.notEqual(selected(finder).kind, "folder");
  }
});

test("a query finds tabs by folder name", async () => {
  basic();
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "work";
  assert.deepEqual(labels(finder).sort(), ["app", "app2", "web"]);
});

test("a query of folder then space name finds the space", async () => {
  basic();
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "work car";
  assert.deepEqual(labels(finder), ["app", "app2"]);
});

test("a query finds a worktree by its checkout's folder name", async () => {
  addSpace("s1", "caren", { tabs: [["main", "working"]] });
  addSpace("s2", "dotfiles-wt", { tabs: [["wt", "working"]] });
  gitAnswer({ cwd: "/work/caren" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/caren/.git" });
  addFolders(null, [WORK, SETUP]);
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "work";
  assert.deepEqual(labels(finder).sort(), ["main", "wt"]);
});

test("chip counts include tabs found by folder name", async () => {
  basic();
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = "work";
  assert.equal(finder.rows().counts.all, 3);
});

const colorOf = (finder, name) => {
  const row = finder.rows().find((r) => r.kind === "head" && r.w.name === name);
  return row.color;
};

test("a space in a colored folder shows the folder color", async () => {
  basic();
  const { finder } = await open();
  assert.equal(colorOf(finder, "caren"), "ansi3");
  const avatar = findAvatar(finder, "caren");
  assert.deepEqual(avatar.$calls.find(([n]) => n === "bg")[1], ["#e3814f"]);
});

test("a grey folder keeps the space color", async () => {
  basic();
  fixture.shared["space.colors"] = { s2: "ansi4" };
  const { finder } = await open();
  assert.equal(colorOf(finder, "dotfiles"), null);
  const avatar = findAvatar(finder, "dotfiles");
  assert.deepEqual(avatar.$calls.find(([n]) => n === "bg")[1], ["#5b8def"]);
});

test("a worktree in a colored folder shows the folder color", async () => {
  addSpace("s1", "caren", { tabs: [["main", "working"], ["main2", "working"]] });
  addSpace("s2", "dotfiles-wt", { tabs: [["wt", "working"], ["wt2", "working"]] });
  gitAnswer({ cwd: "/work/caren" });
  gitAnswer({ cwd: "/work/dotfiles-wt", common: "/work/caren/.git" });
  addFolders(null, [WORK, SETUP]);
  const { finder } = await open();
  assert.equal(colorOf(finder, "dotfiles-wt"), "ansi3");
});

test("the ~ space in a colored folder shows the folder color, as the sidebar does", async () => {
  addSpace("s1", "~", { folder: "/Users/e", tabs: [["shell", "working"]] });
  addFolders(null, [WORK], { s1: "fw" });
  const { finder } = await open();
  const avatar = findAvatar(finder, "~");
  assert.deepEqual(avatar.$calls.find(([n]) => n === "bg")[1], ["#e3814f"]);
});

function findAvatar(finder, name) {
  const walk = (n) => {
    if (!n || typeof n !== "object" || !n.$children) return null;
    if (n.$children.includes(name.toUpperCase()[0]) && n.$calls.some(([c]) => c === "bg")) return n;
    for (const c of n.$children) { const f = walk(c); if (f) return f; }
    return null;
  };
  const tree = finder.render();
  const rowsOf = (n) => (n.$children ?? []).flatMap((c) => [c, ...(typeof c === "object" ? rowsOf(c) : [])]);
  for (const r of rowsOf(tree)) {
    if (typeof r === "object" && texts(r).includes(name)) { const a = walk(r); if (a) return a; }
  }
  throw new Error(`no avatar for ${name}`);
}

function glyphOf(finder, folderName) {
  const rowsOf = (n) => (n.$children ?? []).flatMap((c) => [c, ...(typeof c === "object" ? rowsOf(c) : [])]);
  const row = rowsOf(finder.render()).find((n) => typeof n === "object" && texts(n).includes(folderName) && n.$children.some((c) => c?.$kind === "svg"));
  const glyph = row.$children.find((c) => c?.$kind === "svg");
  return glyph.$calls.find(([n]) => n === "text_color")[1][0];
}

test("a folder header shows its name and a glyph in the folder color", async () => {
  basic();
  const { finder } = await open();
  assert.ok(renderTexts(finder).includes("Work"));
  assert.equal(glyphOf(finder, "Work"), "#e3814f");
});

test("a grey folder's glyph is dim", async () => {
  basic();
  const { finder } = await open();
  assert.equal(glyphOf(finder, "MySetup"), "#dim");
});

test("a remote folder header names its machine", async () => {
  addSpace("s1", "caren", { tabs: [["app", "working"], ["app2", "working"]] });
  addSpace("s2", "journal", { tabs: [["shell", "working"]] });
  addSpace("v1", "caren-vps", { machine: "vps", folder: "/srv/caren", tabs: [["vapp", "working"], ["vapp2", "working"]] });
  addSpace("v2", "loose", { machine: "vps", folder: "/srv/loose", tabs: [["vloose", "working"]] });
  addFolders(null, [WORK]);
  addFolders("vps", [{ id: "fw", name: "Work", color: null, match: "caren" }]);
  const { finder } = await open();
  assert.deepEqual(shape(finder), [
    "F:Work", "0:caren", "  app", "  app2", "0:journal · shell",
    "F:Work · vps", "0:caren-vps", "  vapp", "  vapp2", "0:loose · vloose",
  ]);
});

test("a folder folded in the sidebar shows its tabs", async () => {
  basic();
  addFolders(null, [{ ...WORK, folded: true }, SETUP]);
  const { finder } = await open();
  assert.ok(labels(finder).includes("app"));
});

test("without folder data the rows are today's", async () => {
  basic();
  const { finder } = await open();
  assert.ok(finder.rows().some((r) => r.kind === "folder"));
  reset();
  addSpace("s1", "journal", { tabs: [["shell", "working"], ["shell2", "working"]] });
  const plain = await open();
  assert.deepEqual(shape(plain.finder), ["0:journal", "  shell", "  shell2"]);
  const head = plain.finder.rows().find((r) => r.kind === "head");
  assert.equal(head.folder, false);
  assert.equal(head.color, null);
});

test("folder data changed while open moves no row", async () => {
  basic();
  const { finder } = await open();
  const before = shape(finder);
  fixture.shared["space-folders"] = { "": { list: [SETUP, WORK], of: {}, at: 2 } };
  assert.deepEqual(shape(finder), before);
  const { finder: next } = await open();
  assert.notDeepEqual(shape(next), before);
});

function weakCase() {
  addSpace("d1", "Dotfiles", { folder: "/work/dotfiles", tabs: [["Claude Code", "idle"], ["notes"], ["codex-agent", "idle", { agents: ["codex"] }]] });
  addSpace("d2", "herdr-space-finder-0-5-1", { folder: "/work/hsf", tabs: [["Claude Code", "idle"]] });
  addSpace("d3", "swap-sidebar-leader-key", { folder: "/work/swap", tabs: [["Claude Code", "idle"]] });
  addSpace("h1", "Herdr SpaceFinder", { tabs: [["main", "idle"], ["tests"]] });
  addSpace("k1", "semicolon-space-key", { tabs: [["shell"]] });
  gitAnswer({ cwd: "/work/dotfiles" });
  gitAnswer({ cwd: "/work/hsf", common: "/work/dotfiles/.git" });
  gitAnswer({ cwd: "/work/swap", common: "/work/dotfiles/.git" });
  addFolders(null, [{ id: "fs", name: "MySetup", color: null, match: "" }], { d1: "fs" });
}

async function searching(query) {
  const { finder, cx } = await open();
  press(finder, cx, "/");
  finder.query = query;
  return finder;
}

test("a weak folder-name match hides under a strong space match", async () => {
  weakCase();
  const finder = await searching("space");
  assert.deepEqual(shape(finder), [
    "F:MySetup", "0:Dotfiles (dim)", "1:herdr-space-finder-0-5-1", "  Claude Code",
    "0:Herdr SpaceFinder", "  main", "  tests",
    "0:semicolon-space-key", "  shell",
  ]);
});

test("chip counts leave out hidden weak matches", async () => {
  weakCase();
  const finder = await searching("space");
  const counts = finder.rows().counts;
  assert.equal(counts.all, 4);
  assert.equal(counts.idle, 2);
});

test("a strong match below the divider hides a weak match above it", async () => {
  addSpace("d1", "Dotfiles", { folder: "/work/dotfiles", tabs: [["Claude Code", "blocked"]] });
  addSpace("h1", "Herdr SpaceFinder", { tabs: [["main", "idle"]] });
  addFolders(null, [{ id: "fs", name: "MySetup", color: null, match: "" }], { d1: "fs" });
  const { finder, cx } = await open();
  assert.equal(finder.filter, "blocked");
  press(finder, cx, "/");
  finder.query = "space";
  const kinds = finder.rows().filter((r) => ["folder", "divider", "ctx"].includes(r.kind)).map((r) => r.kind === "ctx" ? r.label : r.kind);
  assert.deepEqual(kinds, ["divider", "main"]);
  assert.equal(finder.rows().counts.blocked, 0);
});

test("a one-letter query hides no match", async () => {
  weakCase();
  const finder = await searching("s");
  assert.equal(labels(finder).length, 8);
});
