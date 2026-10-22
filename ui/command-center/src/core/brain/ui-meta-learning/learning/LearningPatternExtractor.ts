export class LearningPatternExtractor {
  extract(events: string[]) {
    return {
      patterns: events,

      confidence: 0.8,
    };
  }
}
