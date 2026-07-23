import type { CameraTarget } from "./CameraTarget";

export interface CameraPath {

  id: string;

  from: string;

  to: string;

  target: CameraTarget;

}