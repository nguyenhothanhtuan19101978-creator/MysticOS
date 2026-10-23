export interface MysticOSRenderExecutionResult {
  frameId: string;
  [key: string]: unknown;
}

export class MysticOSRenderCompletionAdapter {
  complete(execution: MysticOSRenderExecutionResult) {
    return {
      frameId: execution.frameId,
      completed: true,
      state: "render-complete"
    };
  }
}