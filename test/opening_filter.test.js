import { test } from "node:test";
import assert from "node:assert/strict";
import { openingFilter } from "../mods/space-finder/main.js";

const space = (...statuses) => ({ tabs: statuses.map((status) => ({ status })) });

test("blocked wins over done", () => {
  assert.equal(openingFilter([space("done"), space("idle", "blocked")]), "blocked");
});

test("a done tab opens on done when nothing is blocked", () => {
  assert.equal(openingFilter([space("working"), space(null, "done")]), "done");
});

test("working, idle and no status open on all", () => {
  assert.equal(openingFilter([space("working", "idle", null)]), "all");
});

test("no spaces, or spaces with no tabs, open on all", () => {
  assert.equal(openingFilter([]), "all");
  assert.equal(openingFilter([space()]), "all");
});
