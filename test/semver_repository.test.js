import { test } from "node:test";
import assert from "node:assert/strict";
import { realpathSync } from "node:fs";
import { Repository } from "../script/semver/repository.js";
import { Shell } from "../script/semver/shell.js";
import { FIXED_CLOCK, Fixture, cleanEnv, tempDir } from "./semver_fixture.js";

const repository = (fixture, options = {}) =>
  new Repository({ root: fixture.root, runner: fixture.runner(options), clock: FIXED_CLOCK });
const sectionOf = (changelog, version) => new RegExp(`^## ${version.replace(/\./g, "\\.")} - [\\s\\S]*?(?=^## |$(?![\\s\\S]))`, "m").exec(changelog)[0].trim();

test("Shell call returns stdout only", () => {
  const shell = new Shell(tempDir(), { env: cleanEnv() });
  assert.equal(shell.call(["sh", "-c", "echo out; echo err >&2"]), "out\n");
});

test("Shell call throws with the stderr of a failed command", () => {
  const shell = new Shell(tempDir(), { env: cleanEnv() });
  assert.throws(() => shell.call(["sh", "-c", "echo broken >&2; exit 3"]), (error) => error instanceof Shell.Failed && /broken/.test(error.message));
});

test("a minor merge releases the next minor and deletes the fragment", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor");
  assert.equal(repository(fixture).publish().toString(), "1.1.0");
  assert.equal(fixture.originGit("log", "-1", "--format=%s", "main"), "Release 1.1.0");
  assert.equal(fixture.originGit("log", "-1", "--format=%b", "main"), "[skip ci]");
  assert.equal(fixture.originGit("rev-parse", "1.1.0^{commit}"), fixture.originGit("rev-parse", "main"));
  assert.equal(JSON.parse(fixture.read("package.json")).version, "1.1.0");
  const lock = JSON.parse(fixture.read("package-lock.json"));
  assert.deepEqual([lock.version, lock.packages[""].version], ["1.1.0", "1.1.0"]);
  assert.match(fixture.read("CHANGELOG.md"), /^## 1\.1\.0 - 2026-02-03\n\n### Added\n\n- something new\n\n## 1\.0\.0 /m);
  assert.equal(fixture.originGit("ls-tree", "-r", "--name-only", "main", "changelog.d/shiny.md"), "");
  assert.deepEqual(fixture.created.map((call) => call.tag), ["1.1.0"]);
  assert.equal(fixture.created[0].notes, sectionOf(fixture.read("CHANGELOG.md"), "1.1.0"));
});

test("a merge without a fragment releases a patch", () => {
  const fixture = new Fixture();
  fixture.merge("A dependency bump", { "other.txt": "x\n" });
  assert.equal(repository(fixture).publish().toString(), "1.0.1");
  assert.equal(fixture.originGit("log", "-1", "--format=%s", "main"), "Release 1.0.1");
  assert.match(fixture.read("CHANGELOG.md"), /^## 1\.0\.1 - 2026-02-03\n\n## 1\.0\.0 /m);
});

test("a release commit tip releases nothing", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor");
  repository(fixture).publish();
  assert.equal(repository(fixture).publish(), null);
  assert.equal(fixture.created.length, 1);
});

test("a push rejected by a race retries on the new main", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor");
  let raced = false;
  const before = (command) => {
    if (!command.includes("--atomic") || raced) return;
    raced = true;
    fixture.advanceOrigin();
  };
  assert.equal(repository(fixture, { before }).publish().toString(), "1.1.0");
  assert.deepEqual(fixture.originGit("log", "--format=%s", "-2", "main").split("\n"), ["Release 1.1.0", "another merge"]);
  assert.equal(fixture.originGit("rev-parse", "1.1.0^{commit}"), fixture.originGit("rev-parse", "main"));
});

test("three rejected pushes raise", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor");
  const before = (command) => command.includes("--atomic") && fixture.advanceOrigin();
  assert.throws(() => repository(fixture, { before }).publish(), (error) => error instanceof Shell.Failed && /3 times/.test(error.message));
  assert.equal(fixture.git("tag", "--list", "1.1.0").trim(), "");
  assert.equal(fixture.originGit("tag", "--list", "1.1.0"), "");
});

test("the last refusal's reason ends the error after three rejected pushes", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor");
  const before = (command) => command.includes("--atomic") && fixture.advanceOrigin();
  assert.throws(
    () => repository(fixture, { before }).publish(),
    (error) => /rejected 3 times; the last refusal: [\s\S]*failed to push/.test(error.message),
  );
});

test("the release commit holds only the stamped paths", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("shiny", "minor");
  const before = (command) => {
    if (!command.includes("commit")) return;
    fixture.write("stray.txt", "x\n");
    fixture.git("add", "stray.txt");
  };
  const origin = fixture.originGit("rev-parse", "main");
  assert.throws(() => repository(fixture, { before }).publish(), /stray\.txt/);
  assert.equal(fixture.originGit("rev-parse", "main"), origin);
  assert.equal(fixture.git("rev-parse", "HEAD").trim(), origin);
  assert.equal(fixture.git("tag", "--list", "1.1.0").trim(), "");
});

test("a tag on another commit stops the release", () => {
  const fixture = new Fixture();
  const initial = fixture.git("rev-parse", "HEAD").trim();
  fixture.mergeVersion("1.1.0", undefined, "Release 1.1.0");
  fixture.git("push", "-q", "origin", `${initial}:refs/tags/1.1.0`);
  assert.throws(() => repository(fixture).publish(), /tag 1\.1\.0 points at/);
  assert.deepEqual(fixture.created, []);
});

test("the fixture ignores an inherited GIT_DIR", () => {
  const fixture = new Fixture();
  const saved = process.env.GIT_DIR;
  process.env.GIT_DIR = new URL("../.git", import.meta.url).pathname;
  try {
    const clean = cleanEnv();
    assert.equal(clean.GIT_DIR, undefined);
    assert.equal(realpathSync(new Shell(fixture.root, { env: clean }).call(["git", "rev-parse", "--show-toplevel"]).trim()), realpathSync(fixture.root));
  } finally {
    if (saved === undefined) delete process.env.GIT_DIR;
    else process.env.GIT_DIR = saved;
  }
});

test("the latest version is the highest of the file and the tags", () => {
  const fixture = new Fixture();
  fixture.git("tag", "2.0.0");
  assert.equal(repository(fixture).latestVersion().toString(), "2.0.0");
});

test("fragments are ordered by when they were added", () => {
  const fixture = new Fixture();
  fixture.mergeFragment("zebra", "patch", "### Fixed\n\n- z");
  fixture.mergeFragment("apple", "patch", "### Fixed\n\n- a");
  const names = repository(fixture).fragments().map((fragment) => fragment.path.split("/").at(-1));
  assert.deepEqual(names, ["zebra.md", "apple.md"]);
});

test("reconcile repairs release commits oldest first", () => {
  const fixture = new Fixture();
  const first = fixture.mergeVersion("1.1.0", undefined, "Release 1.1.0");
  const second = fixture.mergeVersion("1.2.0", undefined, "Release 1.2.0");
  repository(fixture).reconcile();
  assert.deepEqual(fixture.created.map((call) => call.tag), ["1.1.0", "1.2.0"]);
  assert.equal(fixture.originGit("rev-parse", "1.1.0^{commit}"), first);
  assert.equal(fixture.originGit("rev-parse", "1.2.0^{commit}"), second);
});

test("a missing GitHub Release is created for a tag that exists", () => {
  const fixture = new Fixture();
  const sha = fixture.mergeVersion("1.1.0");
  fixture.git("tag", "1.1.0");
  fixture.git("push", "-q", "origin", "refs/tags/1.1.0");
  repository(fixture).reconcile();
  assert.deepEqual(fixture.created.map((call) => call.tag), ["1.1.0"]);
  assert.equal(fixture.originGit("rev-parse", "1.1.0^{commit}"), sha);
});
