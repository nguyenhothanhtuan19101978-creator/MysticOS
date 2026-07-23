import { CameraManager } from "./CameraManager";
import type { CameraTarget } from "./CameraTarget";

export class CameraController {

  private readonly manager: CameraManager;

  constructor(manager: CameraManager) {
    this.manager = manager;
  }

  moveTo(target: CameraTarget): void {
    this.manager.move(target);
  }

  getCurrent(): CameraTarget {
    return this.manager.getTarget();
  }

}