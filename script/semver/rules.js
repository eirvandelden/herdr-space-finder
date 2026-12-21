import { Level } from "./level.js";
import { Parsers } from "./parsers.js";
import { Rule } from "./rule.js";

/** The surface of herdr-space-finder: its mods and the shared keys they write. The one repository-specific file. */
export const Rules = Object.freeze({
  ALL: Object.freeze([
    new Rule({ id: "mods", glob: "mods/*/mod.json", parser: Parsers.content, added: Level.MINOR, removed: Level.MAJOR, changed: Level.PATCH }),
    new Rule({ id: "shared", glob: "mods/*/main.js", parser: Parsers.sharedWrites, added: Level.MINOR, removed: Level.MAJOR, changed: null }),
  ]),
});
