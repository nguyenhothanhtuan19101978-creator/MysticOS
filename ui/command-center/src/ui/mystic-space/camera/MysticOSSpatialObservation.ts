export interface SpatialObservation {
  id: string;

  type: "core" | "temple" | "world" | "entity";

  position: {
    x: number;
    y: number;
    z: number;
  };

  visibility: number;

  importance: number;
}
