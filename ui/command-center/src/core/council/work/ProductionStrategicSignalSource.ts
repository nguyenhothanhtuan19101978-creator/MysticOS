import type {
  ProductionStrategicSignal,
  ProductionStrategicSignalSource,
} from "./ProductionStrategicSignal";

import {
  productionStrategicSignalRuntime,
} from "./ProductionStrategicSignalRuntime";

export class StrategicPlanningProductionSignalSource
  implements ProductionStrategicSignalSource
{
  private readonly runtime:
    ProductionStrategicSignalSource;

  constructor(
    runtime: ProductionStrategicSignalSource =
      productionStrategicSignalRuntime,
  ) {
    this.runtime = runtime;
  }

  getCurrentSignal(): ProductionStrategicSignal | null {
    return this.runtime.getCurrentSignal();
  }
}

export const productionStrategicSignalSource =
  new StrategicPlanningProductionSignalSource();