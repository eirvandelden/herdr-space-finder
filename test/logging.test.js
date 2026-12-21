import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { fixture, reset, addSpace, open, key, settle } from "./helpers.js";
import { log, logEntry, trimLog, guard } from "../mods/space-finder/main.js";

const PATH = "/app/space-finder.log";
const lines = () => (fixture.files[PATH] ?? "").split("\n").filter(Boolean);

beforeEach(reset);

test("logEntry holds the time, level, message and a one-line stack", () => {
  const error = new Error("boom");
  const line = logEntry("error", "render failed", error, new Date("2026-12-21T10:00:00Z"));
  assert.match(line, /^2026-12-21T10:00:00.000Z ERROR render failed \| Error: boom/);
  assert.equal(line.split("\n").length, 2);
  assert.ok(line.endsWith("\n"));
});

// QuickJS stacks hold only frames: no "Error: boom" header, unlike V8.
const quickjsError = (message) => Object.assign(new Error(message), { stack: "    at <anonymous> (main.js:2:15)\n" });

test("logEntry keeps the message when the stack holds only frames", () => {
  const line = logEntry("error", "render failed", quickjsError("boom"), new Date(0));
  assert.match(line, /ERROR render failed \| Error: boom ⟶ at <anonymous> \(main.js:2:15\)\n$/);
});

test("logEntry does not repeat the message when the stack starts with it", () => {
  const error = Object.assign(new Error("boom"), { stack: "Error: boom\n    at f (main.js:1:1)" });
  assert.equal(logEntry("error", "x", error, new Date(0)).split("Error: boom").length, 2);
});

test("log keeps two different errors from the same frame", async () => {
  await log("error", "render failed", quickjsError("first"));
  await log("error", "render failed", quickjsError("second"));
  assert.equal(lines().length, 2);
});

test("logEntry keeps an entry on one line when the message has several", () => {
  const line = logEntry("error", "hc failed", quickjsError("stderr:\nno route"), new Date(0));
  assert.equal(line.split("\n").length, 2);
  assert.match(line, /Error: stderr: ⏎ no route ⟶ at <anonymous>/);
});

test("log skips a repeat whose message has several lines", async () => {
  await log("error", "hc failed", quickjsError("stderr:\nno route"));
  await log("error", "hc failed", quickjsError("stderr:\nno route"));
  assert.equal(lines().length, 1);
});

test("log keeps two errors whose messages differ after the first line", async () => {
  await log("warn", "machine list unavailable", quickjsError("hc failed:\nstderr A"));
  await log("warn", "machine list unavailable", quickjsError("hc failed:\nstderr B"));
  assert.equal(lines().length, 2);
});

test("logEntry leaves the detail out when there is no error", () => {
  assert.doesNotMatch(logEntry("warn", "note", undefined, new Date(0)), /\|/);
});

test("trimLog keeps the last lines", () => {
  assert.equal(trimLog("a\nb\nc\nd\n", 2), "c\nd\n");
  assert.equal(trimLog("a\nb\n", 5), "a\nb\n");
});

test("log appends to the file in the app folder", async () => {
  await log("warn", "first");
  await log("warn", "second");
  assert.equal(lines().length, 2);
  assert.match(lines()[1], /WARN second/);
});

test("log keeps only the last 200 lines", async () => {
  for (let i = 0; i < 205; i++) await log("warn", `line ${i}`);
  assert.equal(lines().length, 200);
  assert.match(lines().at(-1), /line 204/);
});

test("log skips a repeat of the previous line", async () => {
  await log("error", "render failed", new Error("boom"));
  await log("error", "render failed", new Error("boom"));
  assert.equal(lines().length, 1);
});

test("log does nothing while herdr-app check runs", async () => {
  fixture.checking = true;
  await log("error", "nope");
  assert.equal(lines().length, 0);
});

test("a failed write is swallowed", async () => {
  fixture.writeFails = true;
  await assert.doesNotReject(log("error", "nope"));
});

test("concurrent logs all land", async () => {
  await Promise.all([log("warn", "a"), log("warn", "b"), log("warn", "c")]);
  assert.equal(lines().length, 3);
});

test("guard logs a sync throw and throws it again", async () => {
  const boom = new Error("boom");
  const wrapped = guard("thing", () => {
    throw boom;
  });
  assert.throws(() => wrapped(), boom);
  await settle();
  assert.match(lines()[0], /ERROR thing failed \| Error: boom/);
});

test("guard logs a rejected promise and rejects again", async () => {
  const wrapped = guard("later", async () => {
    throw new Error("late");
  });
  await assert.rejects(wrapped(), /late/);
  await settle();
  assert.match(lines()[0], /ERROR later failed/);
});

test("guard passes the result and this through", () => {
  const wrapped = guard("ok", function (a) {
    return [this.x, a];
  });
  assert.deepEqual(wrapped.call({ x: 1 }, 2), [1, 2]);
});

test("a render that throws is logged and still throws", async () => {
  addSpace("s1", "one", { tabs: [["a", "idle", { active: true }]] });
  const { finder } = await open();
  finder.rows = () => {
    throw new Error("rows broke");
  };
  assert.throws(() => finder.render(), /rows broke/);
  await settle();
  assert.match(lines().at(-1), /ERROR render failed \| Error: rows broke/);
});

test("a key handler that throws is logged", async () => {
  addSpace("s1", "one", { tabs: [["a", "idle", { active: true }]] });
  const { finder, cx } = await open();
  finder.rows = () => {
    throw new Error("keys broke");
  };
  assert.throws(() => finder.onKey(key("down"), cx), /keys broke/);
  await settle();
  assert.match(lines().at(-1), /ERROR onKey failed/);
});

test("an unreachable machine adds nothing to the log, however many spaces it holds", async () => {
  addSpace("s1", "one", { machine: "mini", tabs: [["a", "idle", { active: true }]] });
  addSpace("s2", "two", { machine: "mini", tabs: [["b", "idle"]] });
  fixture.git["mini|/work/one"] = "reject";
  fixture.git["mini|/work/two"] = "reject";
  await open();
  await settle();
  assert.equal(lines().length, 0);
});

test("a machine list that fails logs a warning", async () => {
  addSpace("s1", "one", { tabs: [["a", "idle", { active: true }]] });
  fixture.machines = null;
  await open();
  await settle();
  assert.match(lines().join("\n"), /WARN machine list unavailable/);
});
