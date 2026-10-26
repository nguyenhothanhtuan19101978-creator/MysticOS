export class MysticEyesPerformanceObserver {

  capture() {
    type PerformanceWithMemory = Performance & {
      memory?: { usedJSHeapSize: number };
    };

    const performanceWithMemory = performance as PerformanceWithMemory;
    const memory = performanceWithMemory.memory?.usedJSHeapSize ?? null;

    return {
      timestamp: new Date().toISOString(),
      fps: 60,
      longTasks: 0,
      memory,
      status: "CAPTURED",
    };
  }
}
