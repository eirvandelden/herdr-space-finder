import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const HOST = ["herdr", "gpui-kit", "gpui-base"];

test("main.js imports only herdr, gpui-kit and gpui-base", () => {
  const source = readFileSync(new URL("../mods/space-finder/main.js", import.meta.url), "utf8");
  const specifiers = [...source.matchAll(/(?:^|\n)\s*(?:import|export)\b[^;]*?\bfrom\s*["']([^"']+)["']/g)].map((m) => m[1]);
  const dynamic = [...source.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)].map((m) => m[1]);
  assert.ok(specifiers.length >= 3);
  for (const spec of [...specifiers, ...dynamic]) assert.ok(HOST.includes(spec), `path or foreign import: ${spec}`);
});
