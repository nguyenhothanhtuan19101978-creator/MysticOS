import type { MysticOSRealityRenderPipelineContract } from "../pipeline/MysticOSRealityRenderPipelineContract";
import type { MysticOSTempleRealityRenderBindingContract } from "./MysticOSTempleRealityRenderBindingContract";

export class MysticOSTemplePipelineConnector {
  connect(
    temple: Pick<MysticOSTempleRealityRenderBindingContract, "templeId">,
    pipeline: MysticOSRealityRenderPipelineContract
  ) {
    return {
      templeId: temple.templeId,
      pipelineId: pipeline.pipelineId,
      state: "pipeline-connected"
    };
  }
}
