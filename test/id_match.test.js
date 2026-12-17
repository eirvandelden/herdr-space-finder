import { test } from "node:test";
import assert from "node:assert/strict";
import { idMatch, score, ID_EXACT, ID_PREFIX } from "../mods/space-finder/main.js";

test("an exact id scores ID_EXACT", () => {
  assert.equal(idMatch("t117", "t117"), ID_EXACT);
  assert.equal(idMatch("vps/t51", "vps/t51"), ID_EXACT);
});

test("a prefix scores ID_PREFIX", () => {
  assert.equal(idMatch("t11", "t117"), ID_PREFIX);
  assert.equal(idMatch("vps/t5", "vps/t51"), ID_PREFIX);
});

test("matching ignores case", () => {
  assert.equal(idMatch("T11", "t11y"), ID_PREFIX);
  assert.equal(idMatch("t11Y", "t11y"), ID_EXACT);
});

test("a bare query matches the id after its machine", () => {
  assert.equal(idMatch("t51", "vps/t51"), ID_EXACT);
  assert.equal(idMatch("t5", "vps/t51"), ID_PREFIX);
});

test("a machine query matches only that machine", () => {
  assert.equal(idMatch("vps/t51", "t51"), null);
  assert.equal(idMatch("vps/t51", "mini/t51"), null);
});

test("t alone, te and vps never match", () => {
  assert.equal(idMatch("t", "t117"), null);
  assert.equal(idMatch("te", "te12"), null);
  assert.equal(idMatch("vps", "vps/t51"), null);
  assert.equal(idMatch("vps/", "vps/t51"), null);
  assert.equal(idMatch("", "t117"), null);
});

test("a non-prefix returns null", () => {
  assert.equal(idMatch("t17", "t117"), null);
  assert.equal(idMatch("t1177", "t117"), null);
});

test("a prefix scores above the best fuzzy score for the same query", () => {
  const query = `t1${"a".repeat(200)}`;
  const best = score(query, query);
  assert.ok(best > 0);
  assert.ok(idMatch(query, `${query}z`) > best);
});
