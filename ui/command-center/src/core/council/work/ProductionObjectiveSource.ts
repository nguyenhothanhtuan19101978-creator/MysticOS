import type {
  ProductionStrategicSignalSource,
} from "./ProductionStrategicSignal";

import {
  productionStrategicSignalSource,
} from "./ProductionStrategicSignalSource";

export interface ProductionObjective {
  readonly objectiveId: string;
  readonly objective: string;
  readonly source: string;
  readonly timestamp: number;
}

export interface ProductionObjectiveSource {
  getCurrentObjective(): ProductionObjective | null;
}

export class StrategicProductionObjectiveSource
  implements ProductionObjectiveSource
{
  private readonly signalSource:
    ProductionStrategicSignalSource;

  constructor(
    signalSource: ProductionStrategicSignalSource =
      productionStrategicSignalSource,
  ) {
    this.signalSource = signalSource;
  }

  getCurrentObjective(): ProductionObjective | null {
    const signal =
      this.signalSource.getCurrentSignal();

    if (!signal) {
      return null;
    }

    return {
      objectiveId: signal.signalId,
      objective: signal.objective,
      source: signal.source,
      timestamp: signal.timestamp,
    };
  }
}

export const productionObjectiveSource =
  new StrategicProductionObjectiveSource();