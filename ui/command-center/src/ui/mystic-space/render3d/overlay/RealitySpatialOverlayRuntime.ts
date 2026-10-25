import type { RealitySpatialOverlayState } from "../contracts/RealitySpatialOverlayState";

export class RealitySpatialOverlayRuntime {
  private overlays: RealitySpatialOverlayState[] = [];

  register(overlay: RealitySpatialOverlayState) {
    this.overlays.push(overlay);
  }

  getOverlays() {
    return this.overlays;
  }
}
