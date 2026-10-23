export interface MysticOSRealityRenderPipelineContext {
  [key: string]: unknown;
}

export interface MysticOSRealityRenderPipelineContract {
  pipelineId: string;
  state: string;
  execute(context: MysticOSRealityRenderPipelineContext): unknown;
}