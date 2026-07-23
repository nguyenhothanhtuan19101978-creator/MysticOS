import { CameraController } from "./CameraController";
import type { CameraTarget } from "./CameraTarget";

export class CameraAnimator {

  private readonly controller: CameraController;

  constructor(controller: CameraController) {
    this.controller = controller;
  }

  flyTo(target: CameraTarget): void {

    console.log("Camera animation...");

    this.controller.moveTo(target);

  }

}