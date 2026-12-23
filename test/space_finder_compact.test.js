import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addSpace, addFolders, fixture, open, reset, shape, press, selected, labels, gitAnswer, calls, renderTexts } from "./helpers.js";

beforeEach(reset);

const WORK = { id: "fw", name: "Work", color: "ansi3", match: "caren*" };
const GREY = { id: "fg", name: "Grey", color: null, match: "grey*" };
const search = (finder, cx, query) => {
  press(finder, cx, "/");
  finder.query = query;
  finder.at = finder.home();
};

/** The first node under `node` for which `test` holds. */
function find(node, test) {
  if (!node || typeof node !== "object" || !node.$children) return null;
  if (test(node)) return node;
  for (const child of node.$children) {
    const found = find(child, test);
    if (found) return found;
  }
  return null;
}
const call = (node, name) => node.$calls.find(([n]) => n === name)?.[1][0];

/** The 18px avatar whose letter is `letter`. */
const avatarOf = (finder, letter) => find(finder.render(), (n) => n.$children.includes(letter) && n.$calls.some(([c]) => c === "bg"));

test("one blocked worktree tab in a folder takes one row", async () => {
  addSpace("s1", "Dotfiles", { tabs: [["main", "working"]] });
  addSpace("s2", "semicolon-space-key", { tabs: [["Status report", "blocked"]] });
  gitAnswer({ cwd: "/work/Dotfiles" });
  gitAnswer({ cwd: "/work/semicolon-space-key", common: "/work/Dotfiles/.git" });
  addFolders(null, [{ id: "fs", name: "MySetup", color: null, match: "none" }], { s1: "fs" });
  const { finder } = await open();
  assert.equal(finder.filter, "blocked");
  const before = finder.rows().findIndex((r) => r.kind === "new");
  assert.equal(before, 1);
  assert.deepEqual(shape(finder), ["0:MySetup › Dotfiles › semicolon-space-key · Status report"]);
  const text = renderTexts(finder);
  const at = (s) => text.indexOf(s);
  assert.ok(at("MySetup › Dotfiles › semicolon-space-key") >= 0);
  assert.ok(at("MySetup › Dotfiles › semicolon-space-key") < text.indexOf("·", at("MySetup › Dotfiles › semicolon-space-key")));
  assert.ok(text.indexOf("·", at("MySetup › Dotfiles › semicolon-space-key")) < at("Status report"));
  assert.ok(avatarOf(finder, "S"));
  assert.equal(avatarOf(finder, "D"), null);
  assert.ok(find(finder.render(), (n) => n.$kind === "svg" && n.$args[0] === "mods/workspace-chrome/folder.svg"));
});

test("a space with one tab shows no space head", async () => {
  addSpace("s1", "journal", { tabs: [["shell", "working"]] });
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:journal · shell"]);
  assert.ok(!finder.rows().some((r) => r.kind === "head"));
});

test("a space with two tabs keeps its space head", async () => {
  addSpace("s1", "dotfiles", { tabs: [["one", "working"], ["two", "working"]] });
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:dotfiles", "  one", "  two"]);
  assert.ok(finder.rows().filter((r) => r.kind === "ctx").every((r) => r.collapsed === null));
});

function tree({ main, kids }) {
  addSpace("s1", "dotfiles", { tabs: main });
  gitAnswer({ cwd: "/work/dotfiles" });
  kids.forEach((tabs, i) => {
    const name = kids.length === 1 ? "dotfiles-wt" : `wt-${"ab"[i]}`;
    addSpace(`k${i}`, name, { tabs });
    gitAnswer({ cwd: `/work/${name}`, common: "/work/dotfiles/.git" });
  });
}

test("a one-tab main checkout and a one-tab worktree space take two rows", async () => {
  tree({ main: [["main", "working"]], kids: [[["wt", "working"]]] });
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:dotfiles · main", "1:dotfiles-wt · wt"]);
  assert.deepEqual(finder.rows().filter((r) => r.kind === "ctx").map((r) => r.collapsed.tree), ["", "└─"]);
});

test("a dim main checkout stays above two one-tab worktree spaces", async () => {
  tree({ main: [["main"]], kids: [[["a", "blocked"]], [["b", "blocked"]]] });
  const { finder } = await open();
  assert.equal(finder.filter, "blocked");
  assert.deepEqual(shape(finder), ["0:dotfiles (dim)", "1:wt-a · a", "1:wt-b · b"]);
  assert.deepEqual(finder.rows().filter((r) => r.kind === "ctx").map((r) => r.collapsed.tree), ["├─", "└─"]);
  assert.ok(finder.rows().filter((r) => r.kind === "ctx").every((r) => r.depth === 1));
});

test("a dim main checkout stays above a worktree space with two tabs", async () => {
  tree({ main: [["main"]], kids: [[["a", "blocked"], ["b", "blocked"]]] });
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:dotfiles (dim)", "1:dotfiles-wt", "  a", "  b"]);
});

test("a folder with two rows keeps its header", async () => {
  addSpace("s1", "caren", { tabs: [["app", "working"]] });
  addSpace("s2", "caren-2", { tabs: [["web", "working"]] });
  addFolders(null, [WORK]);
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["F:Work", "0:caren · app", "0:caren-2 · web"]);
  assert.ok(finder.rows().filter((r) => r.kind === "ctx").every((r) => r.collapsed.folder === null && r.folder));
});

test("a one-row folder on another machine goes into the breadcrumb", async () => {
  addSpace("v1", "caren-vps", { machine: "vps", folder: "/srv/caren", tabs: [["vapp", "working"]] });
  addFolders("vps", [{ id: "fw", name: "Work", color: null, match: "caren" }]);
  const { finder } = await open();
  assert.deepEqual(shape(finder), ["0:Work · vps › caren-vps · vapp"]);
  assert.ok(!finder.rows().some((r) => r.kind === "folder"));
});

test("a space collapses per group", async () => {
  addSpace("s1", "alpha", { tabs: [["chk-a", "blocked"], ["chk-b", "idle"], ["chk-c", "idle"]] });
  const { finder, cx } = await open();
  search(finder, cx, "chk");
  const kinds = finder.rows().filter((r) => ["head", "ctx", "divider"].includes(r.kind)).map((r) => (r.kind === "ctx" ? `${r.label}${r.collapsed ? "*" : ""}` : r.kind));
  assert.deepEqual(kinds, ["chk-a*", "divider", "head", "chk-b", "chk-c"]);
});

test("the earlier fold shows collapsed rows and keeps its count", async () => {
  addSpace("s1", "alpha", { tabs: [["fix", "working"]] });
  addSpace("s2", "journal", { tabs: [["shell"]] });
  const { finder } = await open();
  const count = () => finder.rows().find((r) => r.kind === "earlier").count;
  assert.equal(count(), 1);
  assert.deepEqual(shape(finder), ["0:alpha · fix"]);
  finder.showEarlier = true;
  assert.deepEqual(shape(finder), ["0:alpha · fix", "0:journal · shell"]);
  assert.equal(count(), 1);
});

test("enter and ctrl-d act on a collapsed row", async () => {
  addSpace("s1", "journal", { tabs: [["shell", "blocked"]] });
  const { finder, cx } = await open();
  assert.equal(selected(finder).collapsed.crumb[0], "journal");
  press(finder, cx, "enter");
  assert.deepEqual(calls.run.at(-1), ["tab.select", { id: "s1-t1" }]);
  press(finder, cx, "d", { control: true });
  assert.deepEqual(calls.run.at(-1), ["tab.close", { id: "s1-t1" }]);
});

test("the cursor never rests on a space head or folder header", async () => {
  addSpace("s1", "caren", { tabs: [["a", "working"], ["b", "working"]] });
  addSpace("s2", "caren-2", { tabs: [["c", "working"]] });
  addFolders(null, [WORK]);
  const { finder, cx } = await open();
  for (const way of ["down", "up"]) {
    for (let i = 0; i < 8; i++) {
      press(finder, cx, way);
      assert.ok(!["head", "folder"].includes(selected(finder).kind));
    }
  }
});

test("a collapsed avatar takes the folder color in a colored folder", async () => {
  addSpace("s1", "caren", { tabs: [["app", "working"]] });
  addSpace("s2", "journal", { tabs: [["shell", "working"]] });
  addFolders(null, [WORK]);
  fixture.shared["space.colors"] = { s1: "ansi4", s2: "ansi4" };
  const { finder } = await open();
  assert.deepEqual(call(avatarOf(finder, "C"), "bg"), "#e3814f");
  assert.deepEqual(call(avatarOf(finder, "J"), "bg"), "#5b8def");
});

test("a folded folder glyph takes the folder color, else dim", async () => {
  addSpace("s1", "caren", { tabs: [["app", "working"]] });
  addFolders(null, [WORK]);
  const glyph = (finder) => find(finder.render(), (n) => n.$kind === "svg" && n.$args[0] === "mods/workspace-chrome/folder.svg");
  assert.equal(call(glyph((await open()).finder), "text_color"), "#e3814f");
  reset();
  addSpace("s1", "grey-1", { tabs: [["app", "working"]] });
  addFolders(null, [GREY]);
  assert.equal(call(glyph((await open()).finder), "text_color"), "#dim");
});

test("a query that leaves one match collapses the space", async () => {
  addSpace("s1", "alpha", { tabs: [["fix", "working"], ["build", "working"]] });
  const { finder, cx } = await open();
  assert.deepEqual(shape(finder), ["0:alpha", "  fix", "  build"]);
  search(finder, cx, "fix");
  assert.deepEqual(shape(finder), ["0:alpha · fix"]);
  assert.equal(selected(finder).ctx.name, "fix");
});

test("every shown tab has exactly one tab row", async () => {
  tree({ main: [["main", "working"], ["m2", "working"]], kids: [[["a", "working"]], [["b", "working"], ["c", "working"]]] });
  addSpace("s9", "journal", { tabs: [["shell", "working"]] });
  addSpace("s8", "caren", { tabs: [["app", "working"]] });
  addFolders(null, [WORK]);
  const { finder, cx } = await open();
  press(finder, cx, "a");
  assert.deepEqual(labels(finder).sort(), ["a", "app", "b", "c", "m2", "main", "shell"]);
  assert.equal(finder.rows().filter((r) => r.kind === "ctx").length, 7);
});
