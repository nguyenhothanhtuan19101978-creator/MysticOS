import type { MysticOSFrameExecutionContract } from "./MysticOSFrameExecutionContract";
import type { MysticOSRenderSurfaceContract } from "../surface/MysticOSRenderSurfaceContract";

export class MysticOSFrameDispatcher {
  dispatch(
    frame: Pick<MysticOSFrameExecutionContract, "frameId">,
    surface: MysticOSRenderSurfaceContract
  ) {
    return {
      frameId: frame.frameId,
      surfaceId: surface.surfaceId,
      dispatched: true,
      state: "frame-dispatched"
    };
  }
}