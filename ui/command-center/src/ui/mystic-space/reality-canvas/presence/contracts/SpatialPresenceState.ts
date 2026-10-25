export interface SpatialPresenceState {
  entityId: string;

  identity: string;

  auraLevel: number;

  activity: "idle" | "active" | "evolving";

  visible: boolean;

  timestamp: number;
}
