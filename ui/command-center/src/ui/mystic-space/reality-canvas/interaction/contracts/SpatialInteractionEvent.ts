export interface SpatialInteractionEvent {
  entityId: string;

  eventType: "pointer" | "gesture" | "keyboard";

  timestamp: number;
}
