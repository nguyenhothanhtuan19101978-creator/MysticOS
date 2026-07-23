import type { CameraTarget } from "./CameraTarget";

export class CameraManager {
  private x:number = 0;
private y:number = 0;
private z:number = 10;

  private target: CameraTarget = {
    x: 0,
    y: 5,
    z: 10,

    lookAtX: 0,
    lookAtY: 0,
    lookAtZ: 0,
  };

  getPosition(){

 return {
   x:this.x,
   y:this.y,
   z:this.z
 };

}
  getTarget(): CameraTarget {
    return this.target;
  }

  move(target: CameraTarget): void {
    this.target = target;

    console.log("Camera moved", target);
  }
}