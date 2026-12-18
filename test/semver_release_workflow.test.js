import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
const at = (text) => workflow.indexOf(text);

test("one release runs at a time", () => {
  assert.match(workflow, /concurrency:\n {2}group: release\n {2}cancel-in-progress: false/);
});

test("runs on a push to main and on demand, with write access to contents", () => {
  assert.match(workflow, /push:\n {4}branches: \[main\]/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /permissions:\n {6}contents: write/);
});

test("the token is used only in the release step, after the checks", () => {
  assert.equal(workflow.split("secrets.GITHUB_TOKEN").length - 1, 1);
  assert.ok(at("npm ci") < at("npm run lint"));
  assert.ok(at("npm test") < at("secrets.GITHUB_TOKEN"));
  assert.ok(at("npm run lint") < at("secrets.GITHUB_TOKEN"));
  assert.match(workflow, /persist-credentials: false/);
});

test("every action is pinned to a 40-hex SHA", () => {
  const uses = [...workflow.matchAll(/uses: (\S+)/g)].map((match) => match[1]);
  assert.ok(uses.length > 0);
  uses.forEach((use) => assert.match(use, /@[0-9a-f]{40}$/, use));
});

test("the release pushes through the script, which pushes atomically", () => {
  assert.match(workflow, /node script\/semver\/bin\/release\.js/);
  assert.match(readFileSync(new URL("../script/semver/repository.js", import.meta.url), "utf8"), /"push", "--atomic"/);
});
