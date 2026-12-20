import { Level } from "./level.js";

const ORDER = ["Added", "Changed", "Fixed"];

/** The next version and its notes. Pure: no git, no clock. */
export class Release {
  /**
   * @param {{latest: import("./version.js").Version, fragments: import("./fragment.js").Fragment[], date: Date}} facts
   * @returns {Release}
   */
  static plan({ latest, fragments, date }) {
    const lowest = Level.parse("patch");
    const level = fragments.map((fragment) => fragment.level).reduce((top, each) => (each.compare(top) > 0 ? each : top), lowest);
    return new Release(latest.bump(level), fragments, date);
  }

  #version;
  #fragments;
  #date;

  constructor(version, fragments, date) {
    this.#version = version;
    this.#fragments = fragments;
    this.#date = date;
  }

  /** @returns {import("./version.js").Version} */
  get version() {
    return this.#version;
  }

  /** @returns {string} */
  notes() {
    const parts = [`## ${this.#version} - ${this.#day()}`, ...this.#bulleted(), this.#upgrading()];
    return parts.filter(Boolean).join("\n\n") + "\n";
  }

  /** @returns {string[]} */
  consumed() {
    return this.#fragments.map((fragment) => fragment.path);
  }

  #day() {
    const pad = (number) => String(number).padStart(2, "0");
    const date = this.#date;
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  #bulleted() {
    return ORDER.flatMap((heading) => {
      const texts = this.#fragments.map((fragment) => fragment.sections[heading]).filter(Boolean);
      return texts.length ? [`### ${heading}\n\n${texts.join("\n")}`] : [];
    });
  }

  #upgrading() {
    const steps = this.#fragments.flatMap((fragment) => fragment.upgradingSteps);
    if (steps.length === 0) return null;
    return "### Upgrading\n\n" + steps.map((step, index) => `${index + 1}. ${step}`).join("\n");
  }
}
