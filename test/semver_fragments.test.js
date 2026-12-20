import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { Fragment } from "../script/semver/fragment.js";

const directory = new URL("../changelog.d/", import.meta.url);

test("every fragment in changelog.d parses", () => {
  const names = readdirSync(directory).filter((name) => name.endsWith(".md") && name !== "README.md");
  names.forEach((name) => assert.doesNotThrow(() => Fragment.read(new URL(name, directory).pathname), name));
});
