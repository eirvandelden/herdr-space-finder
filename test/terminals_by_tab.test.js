import { test } from "node:test";
import assert from "node:assert/strict";
import { terminalsByTab } from "../mods/space-finder/main.js";

const pane = (id, tab, terminal) => ({ pane: id, tab, terminal });
const term = (address, parent = null, state = "live") => ({ address, parent, state });

test("lists pane terminals in pane order", () => {
  const panes = [pane("p2", "tab1", "t2"), pane("p1", "tab1", "t1"), pane("p3", "tab2", "t3")];
  const map = terminalsByTab(panes, [term("t1"), term("t2"), term("t3")]);
  assert.deepEqual(map.get("tab1").map((x) => x.address), ["t2", "t1"]);
  assert.deepEqual(map.get("tab2").map((x) => x.address), ["t3"]);
});

test("adds live sub-agents after the pane terminals", () => {
  const panes = [pane("p1", "tab1", "t1"), pane("p2", "tab1", "t2")];
  const map = terminalsByTab(panes, [term("t1"), term("t2"), term("a1", "t1"), term("a2", "t2")]);
  assert.deepEqual(map.get("tab1").map((x) => x.address), ["t1", "t2", "a1", "a2"]);
});

test("a sub-agent focuses its nearest ancestor with a pane", () => {
  const panes = [pane("p1", "tab1", "t1")];
  const map = terminalsByTab(panes, [term("t1"), term("a1", "t1"), term("a2", "a1")]);
  assert.deepEqual(map.get("tab1").find((x) => x.address === "a2"), { address: "a2", pane: "p1" });
});

test("skips mod panes and terminals that are not live", () => {
  const panes = [{ pane: "p0", tab: "tab1", terminal: null }, pane("p1", "tab1", "t1")];
  const map = terminalsByTab(panes, [term("t1"), term("a1", "t1", "exited")]);
  assert.deepEqual(map.get("tab1").map((x) => x.address), ["t1"]);
});

test("a sub-agent with an unknown parent belongs to no tab", () => {
  const map = terminalsByTab([pane("p1", "tab1", "t1")], [term("t1"), term("a1", "t9")]);
  assert.deepEqual(map.get("tab1").map((x) => x.address), ["t1"]);
});

test("a kept sub-agent with its own pane belongs only to that pane's tab", () => {
  const panes = [pane("p1", "tab1", "t1"), pane("p2", "tab2", "a1")];
  const map = terminalsByTab(panes, [term("t1"), term("a1", "t1")]);
  assert.deepEqual(map.get("tab1").map((x) => x.address), ["t1"]);
  assert.deepEqual(map.get("tab2").map((x) => x.address), ["a1"]);
});

test("each terminal carries the pane id to focus", () => {
  const map = terminalsByTab([pane("p1", "tab1", "t1"), pane("p2", "tab1", "t2")], [term("t1"), term("t2")]);
  assert.deepEqual(map.get("tab1"), [{ address: "t1", pane: "p1" }, { address: "t2", pane: "p2" }]);
});
