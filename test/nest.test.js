import { test } from "node:test";
import assert from "node:assert/strict";
import { nest } from "../mods/space-finder/main.js";

const main = { repo: '[null,"/a/.git"]', linked: false };
const linked = { repo: '[null,"/a/.git"]', linked: true };
const found = (name, index, g, scores = [], status = null) => ({
  w: { name, status },
  index,
  g,
  ctxs: scores.map((s) => ({ s, group: "filter" })),
});

test("a worktree space nests under its main checkout", () => {
  const trees = nest([found("a", 0, main, [1]), found("a-wt", 1, linked, [2])]);
  assert.equal(trees.length, 1);
  assert.deepEqual(trees[0].kids.map((k) => k.w.name), ["a-wt"]);
  assert.equal(trees[0].best, 2);
});

test("a kid without a main answer stays flat", () => {
  const trees = nest([found("a", 0, null, [1]), found("a-wt", 1, linked, [1])]);
  assert.deepEqual(trees.map((t) => t.main.w.name), ["a", "a-wt"]);
  assert.ok(trees.every((t) => t.kids.length === 0));
});

test("a main without matches stays above a matching kid", () => {
  const trees = nest([found("a", 0, main), found("a-wt", 1, linked, [1])]);
  assert.equal(trees.length, 1);
  assert.equal(trees[0].main.w.name, "a");
  assert.equal(trees[0].main.ctxs.length, 0);
});

test("drops trees without matches", () => {
  assert.deepEqual(nest([found("a", 0, main), found("b", 1, null)]), []);
});

test("sets blocked and busy from the space status", () => {
  const [tree] = nest([found("a", 0, main, [1], "blocked")]);
  assert.equal(tree.blocked, true);
  assert.ok(tree.busy);
});
