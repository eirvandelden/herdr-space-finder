// Stub of the herdr host module: settable fixtures plus recorders for every call a mod can make.
const empty = () => ({
  spaces: [],
  agents: [],
  terminals: [],
  panes: [],
  shared: {},
  // exec answers, keyed `${machine ?? ""}|${cwd}`: { stdout, code } to answer, "reject" to throw, "hang" to never settle
  git: {},
  machines: [],
  // log file: files by path, `checking` while herdr-app check runs, `writeFails` to make every write reject
  files: {},
  checking: false,
  writeFails: false,
});

export const fixture = empty();
export const calls = { run: [], exec: [], setShared: [], closeOverlay: [], hc: [] };

export function reset() {
  Object.assign(fixture, empty());
  for (const k of Object.keys(calls)) calls[k] = [];
}

export const spaces = () => fixture.spaces;
export const agents = () => fixture.agents;
export const terminals = () => fixture.terminals;
export const panes = () => fixture.panes;
export const props = () => ({ overlay: "overlay-1" });
export const settings = () => ({ zoom: 1 });
export const theme = () =>
  new Proxy({}, { get: (_t, name) => (typeof name === "string" ? `#${name}` : undefined) });

export const shared = (key) => fixture.shared[key];
export function setShared(key, value) {
  calls.setShared.push([key, value]);
  fixture.shared[key] = value;
  return null;
}

export const run = (name, args) => (calls.run.push([name, args]), null);
export const closeOverlay = (id) => (calls.closeOverlay.push(id), null);
export const openOverlay = () => null;

export async function hc(args) {
  calls.hc.push(args);
  const machines = fixture.machines.map((name) => ({ name, state: "connected", temporary: false }));
  return { code: 0, stdout: JSON.stringify({ machines }), stderr: "" };
}

export function exec(command, args = [], options = {}) {
  calls.exec.push({ command, args, ...options });
  const answer = fixture.git[`${options.on ?? ""}|${options.cwd}`];
  if (answer === "hang") return new Promise(() => {});
  if (answer === undefined || answer === "reject") return Promise.reject(new Error("machine does not answer"));
  return Promise.resolve({ code: 0, stderr: "", ...answer });
}

export const appHome = () => "/app";
export const checking = () => fixture.checking;
export const readTextFile = async (path) => fixture.files[path] ?? null;
export async function writeTextFile(path, text, expected) {
  if (fixture.writeFails) throw new Error("disk full");
  if ((fixture.files[path] ?? null) !== expected) throw new Error("stale snapshot");
  fixture.files[path] = text;
  return null;
}
