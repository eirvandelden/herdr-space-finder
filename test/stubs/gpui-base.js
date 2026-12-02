import { div } from "./gpui-kit.js";

export const v_flex = () => div();
export const h_flex = () => div();

export class InputState {
  static new(options) {
    return new InputState(options);
  }

  constructor(options) {
    this.options = options;
    this.text = "";
    this.listeners = {};
    this.focused = false;
  }

  on(event, fn) {
    this.listeners[event] = fn;
  }

  focus() {
    this.focused = true;
  }

  value() {
    return this.text;
  }

  /** Test helper: types text as the input would, firing "change". */
  type(text, cx) {
    this.text = text;
    this.listeners.change?.({}, cx);
  }
}

export const Input = { new: (state) => div(state) };
