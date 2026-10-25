export interface SpatialCameraState {
  position: {
    x: number;
    y: number;
    z: number;
  };

  rotation: {
    x: number;
    y: number;
    z: number;
  };

  zoom: number;

  viewport: {
    width: number;
    height: number;
  };

  timestamp: number;
}
