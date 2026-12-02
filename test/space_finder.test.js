import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addSpace, open, reset, selected, tabNames, headers } from "./helpers.js";

beforeEach(reset);

function threeSpaces({ blocked }) {
  addSpace("s1", "dotfiles", { tabs: [["main", "working"], ["notes"]] });
  addSpace("s2", "space-finder", { active: true, tabs: [["claude", blocked ? "blocked" : "idle", { active: true }], ["main", "done"]] });
  addSpace("s3", "journal", { tabs: [["shell"]] });
}

test("opens on the blocked filter with the cursor on the blocked tab", async () => {
  threeSpaces({ blocked: true });
  const { finder } = await open();
  assert.equal(finder.mode, "filter");
  assert.equal(finder.filter, "blocked");
  assert.deepEqual(headers(finder), ["space-finder"]);
  assert.deepEqual(tabNames(finder), ["claude"]);
  assert.equal(selected(finder).ctx.name, "claude");
});

test("opens on all with the cursor on the current tab when nothing is blocked", async () => {
  threeSpaces({ blocked: false });
  const { finder } = await open();
  assert.equal(finder.filter, "all");
  assert.deepEqual(tabNames(finder).sort(), ["claude", "main", "main", "notes"]);
  assert.equal(selected(finder).ctx.name, "claude");
  assert.equal(selected(finder).w.name, "space-finder");
});
