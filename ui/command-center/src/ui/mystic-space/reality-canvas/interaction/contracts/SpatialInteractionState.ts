export interface SpatialInteractionState {
  targetId: string;

  action: "focus" | "select" | "inspect" | "activate";

  position: {
    x: number;
    y: number;
  };

  active: boolean;

  timestamp: number;
}
