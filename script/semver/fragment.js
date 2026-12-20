import { readFileSync } from "node:fs";
import { Invalid, Level } from "./level.js";

const SECTIONS = ["Added", "Changed", "Fixed", "Upgrading"];

/** One pull request's changelog entry. Validates itself on read. */
export class Fragment {
  static Invalid = Invalid;

  /**
   * @param {string} path
   * @returns {Fragment}
   */
  static read(path) {
    const [front, body] = Fragment.#split(readFileSync(path, "utf8"), path);
    if (!("level" in front)) throw new Invalid(`${path}: the front matter needs a level`);
    Level.parse(front.level);
    const fragment = new Fragment(path, front, Fragment.#sectionsOf(body, path));
    fragment.validate();
    return fragment;
  }

  static #split(text, path) {
    const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
    if (!match) throw new Invalid(`${path}: no front matter`);
    return [Fragment.#frontOf(match[1], path), match[2]];
  }

  static #frontOf(text, path) {
    const front = {};
    for (const line of text.split("\n")) {
      if (line.trim() === "") continue;
      const pair = /^([A-Za-z0-9_-]+):(.*)$/.exec(line);
      if (!pair) throw new Invalid(`${path}: the front matter is not a mapping`);
      front[pair[1]] = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2");
    }
    return front;
  }

  static #sectionsOf(body, path) {
    const [stray, ...rest] = body.split(/^### (.+)$/m);
    if (stray.trim() !== "") throw new Invalid(`${path}: text before the first ### heading`);
    const pairs = [];
    for (let at = 0; at < rest.length; at += 2) pairs.push([rest[at].trim(), rest[at + 1].trim()]);
    Fragment.#checkHeadings(pairs.map(([heading]) => heading), path);
    return Object.fromEntries(pairs);
  }

  static #checkHeadings(headings, path) {
    if (headings.length === 0) throw new Invalid(`${path}: a fragment needs at least one section`);
    const repeated = headings.find((heading, at) => headings.indexOf(heading) !== at);
    if (repeated) throw new Invalid(`${path}: section ${repeated} appears twice`);
    const unknown = headings.find((heading) => !SECTIONS.includes(heading));
    if (unknown) throw new Invalid(`${path}: unknown section ${unknown}`);
  }

  #path;
  #front;
  #sections;

  /**
   * @param {string} path
   * @param {object} front
   * @param {object} sections
   */
  constructor(path, front, sections) {
    this.#path = path;
    this.#front = front;
    this.#sections = sections;
  }

  /** @returns {Level} */
  get level() {
    return Level.parse(this.#front.level);
  }

  /** @returns {Object<string, string>} */
  get sections() {
    return this.#sections;
  }

  /** @returns {string} */
  get path() {
    return this.#path;
  }

  /**
   * Each numbered step of the ### Upgrading section, with its indented continuation lines.
   * @returns {string[]}
   */
  get upgradingSteps() {
    return this.#stepsOf(this.#sections.Upgrading ?? "");
  }

  /** @returns {void} */
  validate() {
    if (this.level.isMajor()) {
      if (this.upgradingSteps.length === 0) {
        throw new Invalid(`${this.#path}: a major fragment needs numbered ### Upgrading steps`);
      }
    } else if ("Upgrading" in this.#sections) {
      throw new Invalid(`${this.#path}: ### Upgrading belongs to a major fragment`);
    }
  }

  #stepsOf(text) {
    const groups = [];
    for (const line of text.split("\n").filter((each) => each.trim() !== "")) {
      if (/^\d+\. /.test(line) || groups.length === 0) groups.push([line]);
      else groups.at(-1).push(line);
    }
    return groups.map((group) => this.#stepFrom(group));
  }

  #stepFrom(group) {
    const [head, ...continuation] = group;
    if (!/^\d+\. \S/.test(head) || !continuation.every((line) => /^ {2,}\S/.test(line))) {
      throw new Invalid(
        `${this.#path}: ### Upgrading holds a line that is not a numbered step or its indented continuation`,
      );
    }
    return [head.replace(/^\d+\. /, ""), ...continuation].join("\n");
  }
}
