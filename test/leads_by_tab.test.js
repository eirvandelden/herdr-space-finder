import { test } from "node:test";
import assert from "node:assert/strict";
import { leadsByTab } from "../mods/space-finder/main.js";

const pane = (id, tab, agent = false) => ({ pane: id, tab, program: { agent } });

test("picks the agent pane over an earlier shell pane", () => {
  const leads = leadsByTab([pane("p1", "a"), pane("p2", "a", true), pane("p3", "a", true)]);
  assert.equal(leads.get("a").pane, "p2");
});

test("falls back to the first pane of the tab", () => {
  const leads = leadsByTab([pane("p1", "a"), pane("p2", "a")]);
  assert.equal(leads.get("a").pane, "p1");
});

test("a tab with no pane has no entry", () => {
  assert.equal(leadsByTab([pane("p1", "a")]).has("b"), false);
});

test("keeps tabs apart", () => {
  const leads = leadsByTab([pane("p1", "a"), pane("p2", "b", true), pane("p3", "a", true)]);
  assert.equal(leads.get("a").pane, "p3");
  assert.equal(leads.get("b").pane, "p2");
});
