import { RealityPatternForecastEngine } from "../forecasting/RealityPatternForecastEngine";

export class RealityForesightRuntime {
  private engine = new RealityPatternForecastEngine();

  analyze(signals: unknown[]) {
    return this.engine.forecast(signals);
  }
}