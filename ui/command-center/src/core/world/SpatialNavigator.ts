import { Portal } from "./Portal";
import type { SceneId } from "../navigation/NavigationContext";

export class SpatialNavigator {
  private readonly portal: Portal;

  constructor(portal: Portal) {
    this.portal = portal;
  }

  go(scene: SceneId): void {
    this.portal.travel(scene);
  }
}