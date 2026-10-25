import type { SpatialCameraDescriptor } from "../contracts/SpatialCameraDescriptor";

export class SpatialCameraRuntime {
  create(camera: SpatialCameraDescriptor) {
    return {
      position: {
        x: camera.initialX,

        y: camera.initialY,

        z: camera.initialZ,
      },

      rotation: {
        x: 0,

        y: 0,

        z: 0,
      },

      zoom: camera.zoom,

      viewport: {
        width: window.innerWidth,

        height: window.innerHeight,
      },

      timestamp: Date.now(),
    };
  }
}
