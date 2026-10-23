import type { ContinuationPlan } from "./ContinuationPlan";
import type { ContinuationSignal } from "./ContinuationSignal";

export interface ContinuationPlannerAdapter {
  generate(
    signal: ContinuationSignal
  ): ContinuationPlan;
}