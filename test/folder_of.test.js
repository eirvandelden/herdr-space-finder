import { test } from "node:test";
import assert from "node:assert/strict";
import { rule, folderOf, localId, treeFolders } from "../mods/space-finder/main.js";

const space = (id, folder, machine = null) => ({ id, name: id, folder, machine, tabs: [] });
const data = (list, of = {}) => ({ list, of });
const f = (id, match) => ({ id, name: id, color: null, match });

test("rule turns ~ into any home", () => {
  const r = rule("~/code");
  for (const path of ["/Users/x/code/a", "/home/y/code", "/root/code"]) assert.ok(r.test(path), path);
  assert.ok(!r.test("/srv/code"));
});

test("rule turns * into one folder name", () => {
  const r = rule("~/code/*/app");
  assert.ok(r.test("/Users/x/code/foo/app"));
  assert.ok(!r.test("/Users/x/code/a/b/app"));
});

test("a rule without / or ~ matches a folder name at any depth", () => {
  const r = rule("caren");
  assert.ok(r.test("/a/b/caren/x"));
  assert.ok(!r.test("/a/carenx"));
  assert.equal(rule("  "), null);
});

test("localId strips the machine prefix", () => {
  assert.equal(localId({ id: "vps/s1", machine: "vps" }), "s1");
  assert.equal(localId({ id: "s1", machine: null }), "s1");
});

test("an explicit folder wins over a matching rule", () => {
  const d = data([f("w", "caren"), f("h", "nothing")], { s1: "h" });
  assert.equal(folderOf(space("s1", "/work/caren"), d, []), "h");
});

test("an empty entry keeps a space out of every folder", () => {
  const d = data([f("w", "caren")], { s1: "" });
  assert.equal(folderOf(space("s1", "/work/caren"), d, []), null);
});

test("an unknown folder id gives no folder", () => {
  const d = data([f("w", "caren")], { s1: "gone" });
  assert.equal(folderOf(space("s1", "/work/caren"), d, []), null);
});

test("the rule that reaches deepest wins", () => {
  const d = data([f("work", "~/code"), f("client", "~/code/client")]);
  assert.equal(folderOf(space("s1", "/Users/e/code/client/app"), d, []), "client");
});

test("the first folder wins a tie", () => {
  const d = data([f("a", "caren"), f("b", "caren")]);
  assert.equal(folderOf(space("s1", "/work/caren"), d, []), "a");
});

test("an entry without of uses the rules, one without list gives no folder", () => {
  const found = [{ w: space("s1", "/work/caren"), g: null }];
  for (const entry of [{}, { list: [f("w", "caren")] }, { of: { s1: "w" } }]) {
    const [folder] = [...treeFolders(found, { "": entry }, []).values()];
    assert.equal(folder?.id ?? null, entry.list ? "w" : null);
  }
});

test("rule builds each pattern once", () => {
  assert.equal(rule("~/code/*/app"), rule("~/code/*/app"));
  assert.equal(rule("  "), rule("  "));
});

test("rule gives the same answer for a pattern with spaces around it", () => {
  assert.equal(rule(" caren ").source, rule("caren").source);
});

test("folderOf looks up a space's place once, however many folders there are", () => {
  const s = { ...space("s1", "/work/s1"), tabs: [{ id: "t1" }] };
  const list = ["a", "b", "c", "d", "e"].map((id) => f(id, `~/${id}`));
  let finds = 0;
  const ps = [{ tab: "t1", cwd: "/Users/x/c/app" }];
  ps.find = (...args) => (finds++, Array.prototype.find.apply(ps, args));
  assert.equal(folderOf(s, data(list), ps), "c");
  assert.equal(finds, 1);
});
