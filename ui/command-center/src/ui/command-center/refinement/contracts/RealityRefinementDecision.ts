export interface RealityRefinementDecision {
  target: string;

  changes: string[];

  priority: "LOW" | "MEDIUM" | "HIGH";

  approved: boolean;
}
