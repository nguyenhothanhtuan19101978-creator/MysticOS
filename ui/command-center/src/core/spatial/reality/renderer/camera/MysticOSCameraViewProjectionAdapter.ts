import type { MysticOSSpatialCameraStateContract } from "./MysticOSSpatialCameraStateContract";

export class MysticOSCameraViewProjectionAdapter {
  project(camera: MysticOSSpatialCameraStateContract) {
    return {
      cameraId: camera.cameraId,
      position: camera.position,
      rotation: camera.rotation,
      state: "view-ready",
    };
  }
}