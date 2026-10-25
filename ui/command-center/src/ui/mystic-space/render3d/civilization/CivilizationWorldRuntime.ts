import type { CivilizationWorldState } from "../contracts/CivilizationWorldState";

export class CivilizationWorldRuntime {
  private state: CivilizationWorldState = {
    worldId: "mysticos-world",

    zones: ["temple", "knowledge", "intelligence", "command"],

    stability: 0.9,

    evolution: 0.8,
  };

  getState() {
    return this.state;
  }
}
