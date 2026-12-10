import { test } from "node:test";
import assert from "node:assert/strict";
import { groupOf } from "../mods/space-finder/main.js";

test("all puts every tab in the filter group", () => {
  for (const status of ["blocked", "done", "working", "idle", null]) assert.equal(groupOf("all", "", status), "filter");
});

test("a matching status is in the filter group", () => {
  assert.equal(groupOf("blocked", "chk", "blocked"), "filter");
});

test("another status without a query is dropped", () => {
  assert.equal(groupOf("blocked", "", "idle"), null);
});
