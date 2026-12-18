import { test } from "node:test";
import assert from "node:assert/strict";
import { Repository } from "../script/semver/repository.js";
import { FIXED_CLOCK, Fixture } from "./semver_fixture.js";

test("two fragments release one major version", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor", "### Added\n\n- a shiny thing");
  fixture.mergeFragment("breaking", "major", "### Changed\n\n- a changed thing\n\n### Upgrading\n\n1. Do the upgrade");

  const released = new Repository({ root: fixture.root, runner: fixture.runner(), clock: FIXED_CLOCK }).publish();

  assert.equal(released.toString(), "2.0.0");
  assert.equal(fixture.originGit("log", "-1", "--format=%s", "main"), "Release 2.0.0");
  assert.equal(fixture.originGit("rev-parse", "2.0.0^{commit}"), fixture.originGit("rev-parse", "main"));
  assert.deepEqual(fixture.created.map((call) => call.tag), ["2.0.0"]);
  assert.equal(
    fixture.created[0].notes,
    "## 2.0.0 - 2026-02-03\n\n### Added\n\n- a shiny thing\n\n### Changed\n\n- a changed thing\n\n### Upgrading\n\n1. Do the upgrade",
  );
});
