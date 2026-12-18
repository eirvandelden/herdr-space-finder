import { Repository } from "../semver.js";

const released = new Repository().publish();
process.stdout.write(released ? `released ${released}\n` : "nothing to release\n");
