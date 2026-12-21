import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../.github/workflows/changelog-check.yml", import.meta.url), "utf8");

test("runs on pull_request with read-only contents", () => {
  assert.match(workflow, /on:\n {2}pull_request:/);
  assert.match(workflow, /permissions:\n {2}contents: read/);
});

test("checks out the full history without credentials", () => {
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /persist-credentials: false/);
});

test("passes the shas through env, not inline", () => {
  assert.match(workflow, /BASE_SHA: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  assert.match(workflow, /node script\/semver\/bin\/surface\.js --base "\$BASE_SHA" --head "\$HEAD_SHA"/);
  assert.ok(!/run:.*\$\{\{/.test(workflow), "no expression inside a run line");
});

test("every action is pinned", () => {
  const uses = [...workflow.matchAll(/uses: (\S+)/g)].map((match) => match[1]);
  assert.ok(uses.length > 0);
  uses.forEach((use) => assert.match(use, /@[0-9a-f]{40}$/, use));
});

test("installs nothing", () => {
  assert.ok(!/\bnpm\b|\bnpx\b/.test(workflow));
  assert.ok(!/cache:/.test(workflow));
});
