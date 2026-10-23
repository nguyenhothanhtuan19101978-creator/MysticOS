interface PerformanceRealityEvidence {
  fps: number;
  longTasks: number;
  memory: number | null;
}

export class PerformanceRealityAnalyzer {
  analyze(evidence: PerformanceRealityEvidence) {
    return {
      fps: evidence.fps,
      healthy: evidence.fps >= 50 && evidence.longTasks === 0,
      memory: evidence.memory,
      status: evidence.fps >= 50
        ? "PERFORMANCE_HEALTHY"
        : "PERFORMANCE_WARNING",
    };
  }
}