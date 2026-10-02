import type {
  ProductionStrategicSignal,
  ProductionStrategicSignalSource,
} from "./ProductionStrategicSignal";

export class ProductionStrategicSignalRuntime
  implements ProductionStrategicSignalSource
{
  private currentSignal:
    ProductionStrategicSignal | null = null;

  publish(
    objective: string,
    rationale: string,
    source = "ProductionReality",
  ): ProductionStrategicSignal {
    const normalizedObjective = objective.trim();

    if (!normalizedObjective) {
      throw new Error(
        "Production strategic objective must not be empty.",
      );
    }

    const signal: ProductionStrategicSignal = {
      signalId: `STRATEGIC-${crypto.randomUUID()}`,
      objective: normalizedObjective,
      rationale: rationale.trim(),
      source,
      timestamp: Date.now(),
    };
console.log(
  "[TRACE SIGNAL] PUBLISH",
  {
    objective: normalizedObjective,
    source,
  },
);
    this.currentSignal = signal;

    return signal;
  }

  getCurrentSignal(): ProductionStrategicSignal | null {
    return this.currentSignal;
  }

  clear(): void {
    this.currentSignal = null;
  }
}

export const productionStrategicSignalRuntime =
  new ProductionStrategicSignalRuntime();