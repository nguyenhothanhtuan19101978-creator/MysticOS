import type { MysticOSCameraMode } from "./MysticOSCameraMode";

export interface MysticOSCameraState {
  position: {
    x: number;
    y: number;
    z: number;
  };

  target: {
    x: number;
    y: number;
    z: number;
  };

  zoom: number;

  mode: MysticOSCameraMode;
}
