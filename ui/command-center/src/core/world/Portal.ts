import { world } from "./index";
import type { SceneId } from "../navigation/NavigationContext";

export class Portal {
  private readonly navigate: (scene: SceneId) => void;

  constructor(
    navigate: (scene: SceneId) => void
  ) {
    this.navigate = navigate;
  }

  travel(destination: SceneId): void {
    const node = world.getNode(destination);

    if (!node) {
      console.warn(`Portal: ${destination} not found`);
      return;
    }

    console.log(`Portal -> ${node.title}`);

    this.navigate(destination);
  }
}