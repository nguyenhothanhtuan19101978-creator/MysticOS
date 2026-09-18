export interface ProductionStrategicSignal {
  readonly signalId: string;
  readonly objective: string;
  readonly rationale: string;
  readonly source: string;
  readonly timestamp: number;
}

export interface ProductionStrategicSignalSource {
  getCurrentSignal(): ProductionStrategicSignal | null;
}