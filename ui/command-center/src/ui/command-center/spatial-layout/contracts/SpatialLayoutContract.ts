export interface SpatialLayoutContract {
  id: string;

  zones: string[];

  depthLayers: number;

  responsive: boolean;

  state: "READY" | "ACTIVE";
}
