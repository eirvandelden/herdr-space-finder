import { test } from "node:test";
import assert from "node:assert/strict";
import { score } from "../mods/space-finder/main.js";

test("matches a subsequence", () => {
  assert.ok(score("sfm", "space-finder main") > 0);
});

test("returns null when no subsequence", () => {
  assert.equal(score("xyz", "space-finder main"), null);
  assert.equal(score("ms", "sm"), null);
});

test("ignores case", () => {
  assert.equal(score("SFM", "space-finder main"), score("sfm", "SPACE-FINDER MAIN"));
});

test("scores a consecutive run above a scattered match", () => {
  assert.ok(score("fin", "finder") > score("fin", "f-i-n"));
});

test("scores a word start above mid-word", () => {
  assert.ok(score("m", "a main") > score("m", "a camel"));
});

test("returns 0 for an empty query", () => {
  assert.equal(score("", "anything"), 0);
});
