import { getCommandCenterZones } from "./CommandCenterSpatialZones";

export class CommandCenterSpatialLayoutEngine {
  compose() {
    return {
      zones: getCommandCenterZones(),

      depthLayers: 3,

      responsive: true,

      state: "ACTIVE",
    };
  }
}
