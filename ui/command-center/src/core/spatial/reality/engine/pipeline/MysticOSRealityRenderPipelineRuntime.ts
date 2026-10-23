export interface MysticOSRealityRenderPipelineRuntimeContext {
  [key: string]: unknown;
}

export class MysticOSRealityRenderPipelineRuntime {
  private pipelineStages: string[] = [
    "scene",
    "camera",
    "lighting",
    "material",
    "frame",
    "surface"
  ];

  execute(context: MysticOSRealityRenderPipelineRuntimeContext) {
    return {
      pipeline: "mysticos-reality-pipeline",
      stages: this.pipelineStages,
      context,
      state: "pipeline-complete"
    };
  }

  getStages() {
    return this.pipelineStages;
  }
}