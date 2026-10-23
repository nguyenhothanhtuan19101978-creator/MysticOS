import {
  runtimeAutonomousCivilizationDirector,
} from "../../runtime/RuntimeAutonomousCivilizationDirector";

export class ProductionCouncilObjectiveActivation {
  private activated = false;

  start(): void {
    if (this.activated) {
      return;
    }

    this.activated = true;

    runtimeAutonomousCivilizationDirector.direct(
      "Autonomously inspect current Council runtime",
    );
  }

  reset(): void {
    this.activated = false;
  }
}

export const productionCouncilObjectiveActivation =
  new ProductionCouncilObjectiveActivation();