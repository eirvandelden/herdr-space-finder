import { test } from "node:test";
import assert from "node:assert/strict";
import { strong } from "../mods/space-finder/main.js";

const c = (fuzzy, id = null) => ({ fuzzy, id });

test("strong keeps a tab at exactly half the best", () => {
  const list = [c(100), c(50)];
  assert.deepEqual(strong(list), list);
});

test("strong hides a tab under half the best", () => {
  assert.deepEqual(strong([c(100), c(49)]), [c(100)]);
});

test("strong keeps a terminal id match with a weak fuzzy score", () => {
  const weak = c(1, 100000);
  assert.deepEqual(strong([c(100), weak]), [c(100), weak]);
});

test("strong keeps an id-only tab with no fuzzy score", () => {
  const only = c(null, 200000);
  assert.deepEqual(strong([c(60), only]), [c(60), only]);
});

test("strong hides nothing when every score is 0", () => {
  const list = [c(0), c(0)];
  assert.deepEqual(strong(list), list);
});

test("strong returns an empty list for no candidates", () => {
  assert.deepEqual(strong([]), []);
});

test("strong keeps the input order and leaves the input untouched", () => {
  const list = [c(60), c(100), c(10), c(70)];
  const copy = [...list];
  const out = strong(list);
  assert.deepEqual(out.map((x) => x.fuzzy), [60, 100, 70]);
  assert.deepEqual(list, copy);
  assert.notEqual(out, list);
});
