import { test } from "node:test";
import assert from "node:assert/strict";
import { pickable } from "../mods/space-finder/main.js";

test("drops head and none rows", () => {
  const rows = [{ kind: "head" }, { kind: "ctx" }, { kind: "none" }, { kind: "earlier" }, { kind: "new" }, { kind: "space" }];
  assert.deepEqual(pickable(rows).map((r) => r.kind), ["ctx", "earlier", "new", "space"]);
});
