import { AutonomousContinuationPlanner } from "./AutonomousContinuationPlanner";

export class AutonomousContinuationPlannerFactory {
  public static create(): AutonomousContinuationPlanner {
    return new AutonomousContinuationPlanner();
  }
}
