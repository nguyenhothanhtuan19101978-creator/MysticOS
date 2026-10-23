import type {
 SpatialObservation
} from "./MysticOSSpatialObservation";


import type {
 CameraAwarenessState
} from "./MysticOSCameraAwarenessState";


export class MysticOSCameraAwarenessController {


 private state:CameraAwarenessState =
 "unknown";


 private observations:SpatialObservation[] = [];


 observe(
  observation:SpatialObservation
 ){

  this.state = "observing";

  this.observations.push(
   observation
  );

 }


 evaluateFocus(){


  if(
   this.observations.length === 0
  ){

   return null;

  }


  const target =
   this.observations
   .sort(
    (a,b)=>

    (
     b.importance *
     b.visibility
    )
    -
    (
     a.importance *
     a.visibility
    )

   )[0];


  this.state = "focused";


  return target;

 }


 getState(){

  return this.state;

 }


 clear(){

  this.observations=[];

  this.state="unknown";

 }

}
