export interface MysticOSDispatchFrame {
  frameId: string;
  [key: string]: unknown;
}

export interface MysticOSDispatchSurface {
  surfaceId: string;
  [key: string]: unknown;
}

export class MysticOSFrameDispatcher {
  dispatch(frame: MysticOSDispatchFrame, surface: MysticOSDispatchSurface) {
    return {
      frameId: frame.frameId,
      surfaceId: surface.surfaceId,
      dispatched: true,
      state: "frame-dispatched"
    };
  }
}