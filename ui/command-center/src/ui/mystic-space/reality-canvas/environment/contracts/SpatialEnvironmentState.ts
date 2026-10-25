export interface SpatialEnvironmentState {
  worldId: string;

  atmosphere: "calm" | "active" | "evolving";

  lightIntensity: number;

  motionLevel: number;

  timestamp: number;
}
