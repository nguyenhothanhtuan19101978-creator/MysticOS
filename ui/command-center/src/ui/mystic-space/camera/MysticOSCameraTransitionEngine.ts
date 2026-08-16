import type {
 CameraTransition
} from "./MysticOSCameraTransitionContract";


import type {
 CameraTransitionState
} from "./MysticOSCameraTransitionState";


export class MysticOSCameraTransitionEngine {


 private transition:CameraTransition | null = null;


 private state:CameraTransitionState =
 "idle";


 start(
  transition:CameraTransition
 ){

  this.transition = transition;

  this.state = "moving";

 }


 update(
  deltaTime:number
 ){


  if(!this.transition){

   return;

  }


  this.transition.progress +=
   deltaTime /
   this.transition.duration;


  if(
   this.transition.progress >= 1
  ){

   this.transition.progress = 1;

   this.state = "arrived";

   this.transition.active = false;

  }

 }


 getPosition(){


  if(!this.transition){

   return null;

  }


  const t =
   this.transition.progress;


  return {

   x:
    this.transition.from.x +
    (
     this.transition.to.x -
     this.transition.from.x
    ) * t,


   y:
    this.transition.from.y +
    (
     this.transition.to.y -
     this.transition.from.y
    ) * t,


   z:
    this.transition.from.z +
    (
     this.transition.to.z -
     this.transition.from.z
    ) * t

  };

 }


 getState(){

  return this.state;

 }


 reset(){

  this.transition = null;

  this.state = "idle";

 }

}
