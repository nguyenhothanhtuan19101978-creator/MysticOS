import type { MysticTempleShellState } from "../contracts/MysticTempleShellState";

export class MysticTempleShellRuntime {
  manifest(
    presence: number,

    identity: number,
  ): MysticTempleShellState {
    const visualPresence = (presence + identity) / 2;

    let state = "HIDDEN";

    if (visualPresence >= 0.8) {
      state = "MANIFESTED_SHELL";
    } else if (visualPresence >= 0.5) {
      state = "AWAKENING_SHELL";
    }

    return {
      shellId: "mystic-temple-visual-shell",

      templeIdentity: "mystic-temple-reality-core",

      visualPresence,

      shellState: state,
    };
  }
}
