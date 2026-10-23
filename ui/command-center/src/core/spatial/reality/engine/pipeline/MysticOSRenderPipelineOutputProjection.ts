export interface MysticOSRenderPipelineResult {
  pipeline: string;
  state: string;
  [key: string]: unknown;
}

export class MysticOSRenderPipelineOutputProjection {
  project(result: MysticOSRenderPipelineResult) {
    return {
      pipeline: result.pipeline,
      state: result.state,
      ready: true
    };
  }
}