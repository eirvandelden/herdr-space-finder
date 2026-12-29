import { test } from "node:test";
import assert from "node:assert/strict";
import { mainOf, treeFolders } from "../mods/space-finder/main.js";

const main = { repo: '[null,"/a/.git"]', linked: false };
const linked = { repo: '[null,"/a/.git"]', linked: true };
const found = (name, g, { machine = null, folder = `/work/${name}` } = {}) => ({ w: { id: name, name, machine, folder, tabs: [] }, g });
const folder = (id, match) => ({ id, name: id, color: null, match });

test("maps a worktree space to the first main checkout of its repo", () => {
  const [a, wt] = [found("a", main), found("a-wt", linked)];
  assert.equal(mainOf([wt, a]).get(wt), a);
});

test("maps a main checkout to itself", () => {
  const a = found("a", main);
  assert.equal(mainOf([a]).get(a), a);
});

test("maps a space without an answer to itself", () => {
  const [a, wt] = [found("a", null), found("a-wt", linked)];
  const map = mainOf([a, wt]);
  assert.equal(map.get(a), a);
  assert.equal(map.get(wt), wt);
});

test("no data gives null for every space", () => {
  const a = found("a", main);
  assert.equal(treeFolders([a], {}, []).get(a), null);
});

test("a worktree space takes its main checkout's folder", () => {
  const [a, wt] = [found("a", main), found("a-wt", linked, { folder: "/work/setup" })];
  const work = folder("w", "a"), setup = folder("s", "setup");
  const map = treeFolders([a, wt], { "": { list: [work, setup], of: {} } }, []);
  assert.equal(map.get(wt), work);
  assert.equal(map.get(a), work);
});

test("a worktree without a main answer uses its own folder", () => {
  const [a, wt] = [found("a", null), found("a-wt", linked, { folder: "/work/setup" })];
  const work = folder("w", "a"), setup = folder("s", "setup");
  const map = treeFolders([a, wt], { "": { list: [work, setup], of: {} } }, []);
  assert.equal(map.get(wt), setup);
});

test("a remote space uses only its own machine's folders", () => {
  const remote = found("a", null, { machine: "vps" });
  const local = folder("l", "a"), vps = folder("v", "a");
  const map = treeFolders([remote], { "": { list: [local], of: {} }, vps: { list: [vps], of: {} } }, []);
  assert.equal(map.get(remote), vps);
  assert.equal(treeFolders([remote], { "": { list: [local], of: {} } }, []).get(remote), null);
});

test("repeated calls build each folder rule once", () => {
  const Real = RegExp;
  const built = [];
  globalThis.RegExp = class extends Real {
    constructor(...args) {
      super(...args);
      built.push(this.source);
    }
  };
  try {
    const spaces = ["a", "b", "c"].map((name) => found(name, null));
    const data = { "": { list: [folder("f1", "~/cachecheck-one"), folder("f2", "cachecheck-two")], of: {} } };
    for (let i = 0; i < 3; i++) treeFolders(spaces, data, []);
    assert.equal(built.filter((source) => source.includes("cachecheck")).length, 2);
  } finally {
    globalThis.RegExp = Real;
  }
});
