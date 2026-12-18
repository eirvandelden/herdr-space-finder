import { test } from "node:test";
import assert from "node:assert/strict";
import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Shell } from "../script/semver/shell.js";
import { Fixture, tempDir } from "./semver_fixture.js";

test("bin/release.js prints nothing to release on a released checkout", () => {
  const fixture = new Fixture();
  const shim = tempDir();
  writeFileSync(join(shim, "gh"), '#!/bin/sh\nif [ "$2" = list ]; then echo 1.0.0; fi\n');
  chmodSync(join(shim, "gh"), 0o755);
  const env = { ...fixture.env, PATH: `${shim}:${process.env.PATH}` };
  const bin = new URL("../script/semver/bin/release.js", import.meta.url).pathname;
  const output = new Shell(fixture.root, { env }).call([process.execPath, bin]);
  assert.equal(output, "nothing to release\n");
});
