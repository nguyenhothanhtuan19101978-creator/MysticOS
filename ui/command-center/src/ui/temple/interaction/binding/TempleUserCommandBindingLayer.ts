import type { TempleCommandBinding } from "./TempleUserCommandBindingContract";

class TempleUserCommandBindingLayer {
  private bindings: TempleCommandBinding[] = [
    {
      command: "OPEN_SURFACE",

      source: "temple",

      target: "temple-main",
    },

    {
      command: "FOCUS_SURFACE",

      source: "founder",

      target: "founder-zone",
    },

    {
      command: "SELECT_SURFACE",

      source: "command",

      target: "command-surface",
    },
  ];

  resolve(command: string) {
    return this.bindings.find((binding) => binding.command === command);
  }

  getBindings() {
    return this.bindings;
  }
}

export const templeUserCommandBindingLayer =
  new TempleUserCommandBindingLayer();
