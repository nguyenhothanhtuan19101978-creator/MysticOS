export interface RealityStartupState {
  rendererReady: boolean;

  cameraReady: boolean;

  layersReady: boolean;

  presenceReady: boolean;
}

export const initialRealityStartupState: RealityStartupState = {
  rendererReady: false,

  cameraReady: false,

  layersReady: false,

  presenceReady: false,
};
