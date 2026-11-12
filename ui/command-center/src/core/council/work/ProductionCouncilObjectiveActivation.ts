import {
  runtimeAutonomousCivilizationDirector,
} from "../../runtime/RuntimeAutonomousCivilizationDirector";

export class ProductionCouncilObjectiveActivation {
  private activated = false;

  start(): void {
    if (this.activated) {
      return;
    }

    runtimeAutonomousCivilizationDirector.direct(
      "Autonomously inspect current Council runtime",
    );

    this.activated = true;
  }

  reset(): void {
    this.activated = false;
  }
}

export const productionCouncilObjectiveActivation =
  new ProductionCouncilObjectiveActivation();