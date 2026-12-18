import { test } from "node:test";
import assert from "node:assert/strict";
import { Fragment } from "../script/semver/fragment.js";
import { tempFile } from "./semver_fixture.js";

const read = (text) => Fragment.read(tempFile(text));
const invalid = (text, pattern) => assert.throws(() => read(text), (error) => error instanceof Fragment.Invalid && pattern.test(error.message));

test("reads a level and its sections", () => {
  const fragment = read("---\nlevel: minor\n---\n\n### Added\n\n- one\n\n### Fixed\n\n- two\n");
  assert.equal(fragment.level.toString(), "minor");
  assert.deepEqual(fragment.sections, { Added: "- one", Fixed: "- two" });
});

test("needs front matter", () => {
  invalid("### Added\n\n- one\n", /no front matter/);
});

test("front matter must be key: value lines", () => {
  invalid("---\n- level\n---\n\n### Added\n\n- one\n", /not a mapping/);
});

test("front matter needs a level, and an unknown level is refused", () => {
  invalid("---\nother: 1\n---\n\n### Added\n\n- one\n", /needs a level/);
  invalid("---\nlevel: huge\n---\n\n### Added\n\n- one\n", /unknown level/);
});

test("strips one pair of matching quotes from a value", () => {
  assert.equal(read("---\nlevel: \"patch\"\n---\n\n### Fixed\n\n- one\n").level.toString(), "patch");
});

test("refuses an unknown section", () => {
  invalid("---\nlevel: patch\n---\n\n### Removed\n\n- one\n", /unknown section Removed/);
});

test("refuses a repeated section", () => {
  invalid("---\nlevel: patch\n---\n\n### Fixed\n\n- one\n\n### Fixed\n\n- two\n", /appears twice/);
});

test("refuses text before the first heading", () => {
  invalid("---\nlevel: patch\n---\n\nsome words\n\n### Fixed\n\n- one\n", /before the first/);
});

test("needs at least one section", () => {
  invalid("---\nlevel: patch\n---\n", /at least one section/);
});

test("a major fragment needs numbered Upgrading steps", () => {
  invalid("---\nlevel: major\n---\n\n### Changed\n\n- one\n", /needs numbered/);
  const fragment = read("---\nlevel: major\n---\n\n### Upgrading\n\n1. Do this\n   ```sh\n   run it\n   ```\n2. Then that\n");
  assert.deepEqual(fragment.upgradingSteps, ["Do this\n   ```sh\n   run it\n   ```", "Then that"]);
});

test("Upgrading belongs to a major fragment", () => {
  invalid("---\nlevel: minor\n---\n\n### Upgrading\n\n1. Do this\n", /belongs to a major/);
});

test("an Upgrading line that is not a step is refused", () => {
  invalid("---\nlevel: major\n---\n\n### Upgrading\n\nJust words\n", /not a numbered step/);
});
