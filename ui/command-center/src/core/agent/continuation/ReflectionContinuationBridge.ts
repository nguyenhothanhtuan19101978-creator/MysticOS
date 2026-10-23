import type { ContinuationPlan } from "./ContinuationPlan";
import type { ContinuationSignal } from "./ContinuationSignal";
import { AutonomousContinuationPlanner } from "./AutonomousContinuationPlanner";

export interface ReflectionResult {
  task: string;

  score: number;

  insight?: string;

  recommendation?: string;
}

export class ReflectionContinuationBridge {
  private readonly planner: AutonomousContinuationPlanner;

  constructor(
    planner: AutonomousContinuationPlanner
  ) {
    this.planner = planner;
  }

  public analyze(
    reflection: ReflectionResult
  ): ContinuationPlan {

    const signal: ContinuationSignal = {
      completedTask: reflection.task,

      reflectionScore: reflection.score,

      detectedGap: reflection.insight,

      suggestedDirection:
        reflection.recommendation
    };

    return this.planner.createPlan(signal);
  }
}