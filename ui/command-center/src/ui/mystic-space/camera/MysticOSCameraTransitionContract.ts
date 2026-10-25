export interface CameraVector3 {
  x: number;

  y: number;

  z: number;
}

export interface CameraTransition {
  from: CameraVector3;

  to: CameraVector3;

  duration: number;

  progress: number;

  active: boolean;
}
