// Stub of gpui-kit: a chainable element that records what a render attaches to it.
function element(kind, args = []) {
  const node = { $kind: kind, $args: args, $calls: [], $children: [], $handlers: {} };
  const proxy = new Proxy(node, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (typeof prop === "symbol") return undefined;
      return (...a) => {
        target.$calls.push([prop, a]);
        if (prop === "on_key_down") target.$handlers.on_key_down = a[0];
        if (prop === "child" && a[0] !== undefined && a[0] !== null) target.$children.push(a[0]);
        if (prop === "children") target.$children.push(...a[0]);
        if (prop === "when" && a[0]) a[1](proxy);
        return proxy;
      };
    },
  });
  return proxy;
}

export class View {}
export const div = (...a) => element("div", a);
export const svg = (...a) => element("svg", a);
