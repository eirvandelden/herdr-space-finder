import { test } from "node:test";
import assert from "node:assert/strict";
import { folderBlocks } from "../mods/space-finder/main.js";

const folder = (id, name = id) => ({ id, name, color: null });
const tree = (name, index, fo, { machine = null, best = 0, blocked = false } = {}) => ({ main: { w: { name, machine }, index, folder: fo }, best, blocked });
const names = (blocks) => blocks.map((b) => `${b.folder?.name ?? "-"}${b.machine ? `@${b.machine}` : ""}:${b.trees.map((t) => t.main.w.name).join(",")}`);

const W = folder("w", "Work"), S = folder("s", "Setup");
const all = { "": { list: [W, S], of: {} } };

test("without a query, folders keep list order and the no-folder block comes after them", () => {
  const blocks = folderBlocks([tree("j", 0, null), tree("d", 1, S), tree("c", 2, W)], all, "");
  assert.deepEqual(names(blocks), ["Work:c", "Setup:d", "-:j"]);
});

test("blocks keep their trees' order", () => {
  const blocks = folderBlocks([tree("b", 5, W), tree("a", 1, W)], all, "");
  assert.deepEqual(names(blocks), ["Work:b,a"]);
});

test("an empty list gives no blocks", () => {
  assert.deepEqual(folderBlocks([], all, ""), []);
});

test("without a query, a block with a blocked tree comes first", () => {
  const blocks = folderBlocks([tree("c", 0, W), tree("d", 1, S, { blocked: true })], all, "");
  assert.deepEqual(names(blocks), ["Setup:d", "Work:c"]);
});

test("with a query, blocks sort by best score", () => {
  const blocks = folderBlocks([tree("c", 0, W, { best: 5 }), tree("d", 1, S, { best: 9 })], all, "q");
  assert.deepEqual(names(blocks), ["Setup:d", "Work:c"]);
});

test("a tie keeps sidebar order", () => {
  const blocks = folderBlocks([tree("d", 0, S, { best: 5 }), tree("c", 1, W, { best: 5 })], all, "q");
  assert.deepEqual(names(blocks), ["Work:c", "Setup:d"]);
});

test("with a query, a no-folder block ranks by its score", () => {
  const blocks = folderBlocks([tree("c", 0, W, { best: 5 }), tree("j", 1, null, { best: 9 })], all, "q");
  assert.deepEqual(names(blocks), ["-:j", "Work:c"]);
});

test("each machine's folders, then its no-folder block, this computer first", () => {
  const V = folder("v", "Work");
  const data = { ...all, vps: { list: [V], of: {} } };
  const trees = [tree("r2", 0, null, { machine: "vps" }), tree("r1", 1, V, { machine: "vps" }), tree("j", 2, null), tree("c", 3, W)];
  assert.deepEqual(names(folderBlocks(trees, data, "")), ["Work:c", "-:j", "Work@vps:r1", "-@vps:r2"]);
});

test("folders with the same id on two machines stay apart", () => {
  const A = folder("same", "Work"), B = folder("same", "Work");
  const data = { "": { list: [A], of: {} }, vps: { list: [B], of: {} } };
  const blocks = folderBlocks([tree("l", 0, A), tree("r", 1, B, { machine: "vps" })], data, "");
  assert.deepEqual(names(blocks), ["Work:l", "Work@vps:r"]);
});
