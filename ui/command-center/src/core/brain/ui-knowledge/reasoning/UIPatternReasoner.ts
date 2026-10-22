export class UIPatternReasoner {
  detect(observations: string[]) {
    return {
      type: "PATTERN",

      pattern: observations.join(","),

      confidence: 0.75,
    };
  }
}
