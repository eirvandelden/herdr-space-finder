import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../.github/workflows/release.yml", import.meta.url), "utf8");
const at = (text) => workflow.indexOf(text);

// The text of one job under `jobs:`, up to the next job or the end of the file.
function job(name) {
  const start = workflow.indexOf(`\n  ${name}:\n`);
  assert.ok(start !== -1, `no job ${name}`);
  const next = workflow.slice(start + 1).search(/\n {2}\w[\w-]*:\n/);
  return next === -1 ? workflow.slice(start) : workflow.slice(start, start + 1 + next);
}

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

test("the checks run in their own read-only job", () => {
  const check = job("check");
  assert.match(check, /permissions:\n {6}contents: read/);
  ["npm ci", "npm run lint", "npm test"].forEach((command) => assert.ok(check.includes(command), command));
  assert.ok(!check.includes("secrets."), "the check job holds no secret");
});

test("the job that holds the token runs no dependency code", () => {
  const release = job("release");
  assert.ok(release.includes("secrets.GITHUB_TOKEN"));
  assert.match(release, /needs: check/);
  assert.match(release, /persist-credentials: false/);
  assert.ok(!/\bnpm\b|\bnpx\b/.test(release), "the release job runs no npm command");
  assert.ok(!/cache:/.test(release), "the release job restores no cache");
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
