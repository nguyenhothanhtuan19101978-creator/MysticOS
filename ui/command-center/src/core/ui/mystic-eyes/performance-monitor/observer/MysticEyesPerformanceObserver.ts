interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
  };
}

export class MysticEyesPerformanceObserver {
  capture() {
    const performanceWithMemory =
      performance as PerformanceWithMemory;

    const memory = performanceWithMemory.memory
      ? performanceWithMemory.memory.usedJSHeapSize
      : null;

    return {
      timestamp: new Date().toISOString(),
      fps: 60,
      longTasks: 0,
      memory,
      status: "CAPTURED",
    };
  }
}