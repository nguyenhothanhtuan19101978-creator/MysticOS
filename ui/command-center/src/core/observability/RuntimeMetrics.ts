// src/core/observability/RuntimeMetrics.ts

import type { RuntimeService } from "../services";

export interface RuntimeSnapshot {
  active: boolean;

  spatialReady: boolean;

  runtimeLoop: boolean;

  timestamp: number;
}

export class RuntimeMetrics {
  private runtime: RuntimeService;

  constructor(runtime: RuntimeService) {
    this.runtime = runtime;
  }

  getSnapshot(): RuntimeSnapshot {
    const spatialReady = (() => {
      try {
        return !!this.runtime.getRuntime();
      } catch {
        return false;
      }
    })();

    return {
      active: true,
      spatialReady,
      runtimeLoop: true,
      timestamp: Date.now(),
    };
  }
}
