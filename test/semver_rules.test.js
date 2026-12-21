import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { Check } from "../script/semver/check.js";
import { Rules } from "../script/semver/rules.js";
import { Fixture } from "./semver_fixture.js";

const bin = new URL("../script/semver/bin/surface.js", import.meta.url).pathname;
const MAIN = `import { shared, setShared } from "herdr";
const CACHE = "space-finder.git";
const kept = shared("space-folders");
if (kept) setShared("space.colors", kept);
setShared(CACHE, {});
`;
const fragment = (level, extra = "") => `---\nlevel: ${level}\n${extra}---\n\n### Fixed\n\n- x\n`;
const major = "---\nlevel: major\n---\n\n### Upgrading\n\n1. Relink the mod\n";

const fixture = () => {
  const repo = new Fixture();
  repo.merge("Mod", { "mods/space-finder/mod.json": '{"id":"space-finder"}\n', "mods/space-finder/main.js": MAIN });
  repo.branch("topic");
  return repo;
};
const run = (repo) => spawnSync(process.execPath, [bin, "--base", "main", "--head", "HEAD"], { cwd: repo.root, env: repo.env, encoding: "utf8" });

test("every rule id is unique", () => {
  const ids = Rules.ALL.map((rule) => rule.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("mods/space-finder/mod.json matches the mods rule", () => {
  const [mods] = Rules.ALL.filter((rule) => rule.id === "mods");
  assert.equal(mods.isMatch("mods/space-finder/mod.json"), true);
  assert.equal(mods.isMatch("mods/space-finder/main.js"), false);
});

test("mods/space-finder/main.js matches the shared rule", () => {
  const [shared] = Rules.ALL.filter((rule) => rule.id === "shared");
  assert.equal(shared.isMatch("mods/space-finder/main.js"), true);
});

test("the shared rule sees space.colors and space-finder.git in main.js", () => {
  const [shared] = Rules.ALL.filter((rule) => rule.id === "shared");
  const reasons = shared.findings({ path: "mods/space-finder/main.js", before: null, after: MAIN }).map((each) => each.reason);
  assert.deepEqual(reasons.sort(), ["added shared:space-finder.git", "added shared:space.colors"]);
});

test("removing a mod with a minor fragment fails and names the file and level", () => {
  const repo = fixture();
  repo.git("rm", "-q", "mods/space-finder/mod.json");
  repo.commit("Remove the mod", { "changelog.d/drop.md": fragment("minor") });
  const result = run(repo);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /FAIL mods\/space-finder\/mod\.json: removed content needs at least major, declared minor \(mods\)/);
});

test("a major fragment passes a removed mod", () => {
  const repo = fixture();
  repo.git("rm", "-q", "mods/space-finder/mod.json");
  repo.commit("Remove the mod", { "changelog.d/drop.md": major });
  assert.equal(run(repo).status, 0);
});

test("a removed shared key fails with a patch fragment", () => {
  const repo = fixture();
  repo.commit("Drop the write", { "mods/space-finder/main.js": MAIN.replace('if (kept) setShared("space.colors", kept);\n', ""), "changelog.d/x.md": fragment("patch") });
  const result = run(repo);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /FAIL mods\/space-finder\/main\.js: removed shared:space\.colors needs at least major, declared patch \(shared\)/);
});

test("an override for the shared rule passes and its line shows the reason", () => {
  const repo = fixture();
  const text = fragment("patch", "overrides:\n  shared: space.colors had no reader\n");
  repo.commit("Drop the write", { "mods/space-finder/main.js": MAIN.replace('if (kept) setShared("space.colors", kept);\n', ""), "changelog.d/x.md": text });
  const result = run(repo);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /overridden: space\.colors had no reader \(shared, mods\/space-finder\/main\.js: removed shared:space\.colors\)/);
});

test("adding a mod without a fragment fails", () => {
  const repo = fixture();
  repo.commit("New mod", { "mods/space-peek/mod.json": "{}\n" });
  const result = run(repo);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /FAIL mods\/space-peek\/mod\.json: added content needs at least minor, declared patch \(mods\)/);
});

test("an edit that keeps every shared write passes without a fragment", () => {
  const repo = fixture();
  repo.commit("Edit code", { "mods/space-finder/main.js": `${MAIN}const more = 1;\n` });
  const result = run(repo);
  assert.equal(result.status, 0, result.stdout);
  assert.equal(Check.between({ base: "main", head: "HEAD", runner: repo.runner() }).verdict().isPassed(), true);
});
