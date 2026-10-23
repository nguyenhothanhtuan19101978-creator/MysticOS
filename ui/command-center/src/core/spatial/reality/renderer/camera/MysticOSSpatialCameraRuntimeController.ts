import type { MysticOSSpatialCameraStateContract } from "./MysticOSSpatialCameraStateContract";

type CameraVector = MysticOSSpatialCameraStateContract["position"];

export class MysticOSSpatialCameraRuntimeController {
  private cameras = new Map<string, MysticOSSpatialCameraStateContract>();

  register(camera: MysticOSSpatialCameraStateContract): void {
    this.cameras.set(camera.cameraId, camera);
  }

  move(cameraId: string, position: CameraVector): void {
    const camera = this.cameras.get(cameraId);
    if (!camera) return;
    camera.position = position;
  }

  rotate(cameraId: string, rotation: MysticOSSpatialCameraStateContract["rotation"]): void {
    const camera = this.cameras.get(cameraId);
    if (!camera) return;
    camera.rotation = rotation;
  }

  resolve(cameraId: string): MysticOSSpatialCameraStateContract | undefined {
    return this.cameras.get(cameraId);
  }
}