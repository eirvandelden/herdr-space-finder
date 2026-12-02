import { test } from "node:test";
import assert from "node:assert/strict";
import { worktree } from "../mods/space-finder/main.js";

test("a main checkout is not linked", () => {
  assert.equal(worktree(null, "/work/app\n/work/app/.git\n").linked, false);
});

test("a linked worktree is linked", () => {
  assert.equal(worktree(null, "/work/app-wt\n/work/app/.git\n").linked, true);
});

test("the repo key holds the machine", () => {
  assert.equal(worktree("mini", "/srv/app\n/srv/app/.git\n").repo, JSON.stringify(["mini", "/srv/app/.git"]));
  assert.notEqual(worktree(null, "/srv/app\n/srv/app/.git\n").repo, worktree("mini", "/srv/app\n/srv/app/.git\n").repo);
});

test("output without two lines is no answer", () => {
  assert.equal(worktree(null, ""), null);
});
