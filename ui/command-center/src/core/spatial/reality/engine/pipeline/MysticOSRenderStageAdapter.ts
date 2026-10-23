export class MysticOSRenderStageAdapter {
  run(stage: string, payload: unknown) {
    return {
      stage,
      payload,
      completed: true
    };
  }
}