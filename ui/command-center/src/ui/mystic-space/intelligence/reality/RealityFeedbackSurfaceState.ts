export interface RealityFeedbackSurfaceState {
  presenceId: string;

  intelligence: "low" | "medium" | "high";

  confidence: number;

  visible: boolean;
}
