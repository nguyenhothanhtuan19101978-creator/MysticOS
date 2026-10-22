export class FailurePredictionModel {
  predict(history: string[]) {
    return {
      patternDetected: history.length > 2,

      prediction: "Possible future UI degradation",
    };
  }
}
