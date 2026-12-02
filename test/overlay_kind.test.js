import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// herdr.d.ts and the herdr-app AGENTS.md: "Esc closes the top dialog or popup", before the mod sees
// it, so no stop_propagation() helps. A "window" overlay is the kind where "Esc goes to the mod".
// The stubs have no host, so this proves the declared kind, not the live Esc dispatch.
test("the finder opens as a window overlay so the first Esc reaches the mod", () => {
  const mod = JSON.parse(readFileSync(new URL("../mods/space-finder/mod.json", import.meta.url), "utf8"));
  assert.equal(mod.overlay.kind, "window");
});
