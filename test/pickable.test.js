import { test } from "node:test";
import assert from "node:assert/strict";
import { pickable } from "../mods/space-finder/main.js";

test("drops head, divider and none rows", () => {
  const rows = [{ kind: "head" }, { kind: "ctx" }, { kind: "divider" }, { kind: "none" }, { kind: "earlier" }, { kind: "new" }, { kind: "space" }];
  assert.deepEqual(pickable(rows).map((r) => r.kind), ["ctx", "earlier", "new", "space"]);
});

test("drops folder rows", () => {
  assert.deepEqual(pickable([{ kind: "folder" }, { kind: "ctx" }]).map((r) => r.kind), ["ctx"]);
});
