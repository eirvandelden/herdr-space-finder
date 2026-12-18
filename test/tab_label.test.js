import { test } from "node:test";
import assert from "node:assert/strict";
import { tabLabel } from "../mods/space-finder/main.js";

const CLAUDE = { key: "claude", name: "Claude Code", agent: true, shell: false };
const ZSH = { key: "zsh", name: "zsh", agent: false, shell: true };
const tab = (name, named = true) => ({ id: "t", name, named });
const lead = (program, title = "", terminal = "t9") => ({ program, title, terminal });

test("a named tab shows its name", () => {
  assert.equal(tabLabel(tab("notes"), lead(ZSH)), "notes");
});

test("an unnamed tab with no lead shows Terminal", () => {
  assert.equal(tabLabel(tab("2", false), undefined), "Terminal");
});

test("an unnamed tab shows its lead program name", () => {
  assert.equal(tabLabel(tab("2", false), lead(ZSH, "whatever")), "zsh");
});

test("an unnamed agent tab shows its telling title without the status glyph", () => {
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "✳ Fix the build")), "Fix the build");
});

test("a tab named after its program follows the telling title", () => {
  assert.equal(tabLabel(tab("Claude Code"), lead(CLAUDE, "Fix the build")), "Fix the build");
});

test("a given name stays under a telling title", () => {
  assert.equal(tabLabel(tab("notes"), lead(CLAUDE, "Fix the build")), "notes");
});

test("a path title keeps the base", () => {
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "~/Developer/app")), "Claude Code");
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "/work/app")), "Claude Code");
});

test("a title equal to the terminal id, the program name or the program key keeps the base", () => {
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "t9")), "Claude Code");
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "Claude Code")), "Claude Code");
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "Claude")), "Claude Code");
});

test("a title holding @ keeps the base", () => {
  assert.equal(tabLabel(tab("2", false), lead(CLAUDE, "me@host: ~")), "Claude Code");
});

test("a mod pane lead without a program shows Terminal", () => {
  assert.equal(tabLabel(tab("2", false), { title: "x" }), "Terminal");
});
