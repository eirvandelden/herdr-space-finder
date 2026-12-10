import { test } from "node:test";
import assert from "node:assert/strict";
import { order } from "../mods/space-finder/main.js";

const tree = (name, index, best, blocked = false) => ({ main: { w: { name }, index }, best, blocked });
const names = (trees) => trees.map((t) => t.main.w.name);

test("with a query best score first, then blocked, then index", () => {
  const trees = [tree("c", 2, 5), tree("a", 0, 5), tree("b", 1, 5, true), tree("d", 3, 9)];
  assert.deepEqual(names(order(trees, "q")), ["d", "b", "a", "c"]);
});

test("without a query blocked first, then index", () => {
  const trees = [tree("c", 2, 0), tree("a", 0, 0), tree("b", 1, 0, true)];
  assert.deepEqual(names(order(trees, "")), ["b", "a", "c"]);
});

test("leaves its input unchanged", () => {
  const trees = [tree("b", 1, 0), tree("a", 0, 0)];
  order(trees, "");
  assert.deepEqual(names(trees), ["b", "a"]);
});
