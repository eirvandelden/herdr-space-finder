import { test } from "node:test";
import assert from "node:assert/strict";
import { rule } from "../mods/space-finder/main.js";

const PATTERNS = ["~/code", "~/code/*/app", "caren", " caren ", "/srv/*/x.y", "herdr-*", "caren/"];

test("rule gives the same object for the same pattern", () => {
  for (const pattern of PATTERNS) assert.equal(rule(pattern), rule(pattern), pattern);
});

test("rule gives null for a blank pattern, every time", () => {
  assert.equal(rule("  "), null);
  assert.equal(rule("  "), null);
  assert.equal(rule(""), null);
});

test("rule gives the same matches as a copy of the module with an empty cache", async () => {
  const fresh = await import("../mods/space-finder/main.js?uncached");
  const paths = ["/Users/x/code/a/app", "/home/y/code", "/a/b/caren/x", "/a/carenx", "/srv/q/x.y/z", "/srv/q/xzy", "/w/herdr-a/b"];
  for (const pattern of PATTERNS) {
    for (const path of paths) assert.equal(rule(pattern).test(path), fresh.rule(pattern).test(path), `${pattern} ${path}`);
  }
});
