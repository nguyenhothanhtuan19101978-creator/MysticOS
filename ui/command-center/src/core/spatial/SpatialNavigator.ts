import {
 portalManager
} from "./PortalManager";


import {
 eventBus
} from "../kernel/EventBus";



class SpatialNavigator {


 private currentSpace =
 "command-center";



 getCurrentSpace(){

  return this.currentSpace;

 }



 moveTo(
  target:string
 ){

  const allowed =
   portalManager.openPortal(
    this.currentSpace,
    target
   );


  if(!allowed){

    return false;

  }



  const previous =
   this.currentSpace;



  this.currentSpace =
   target;



  eventBus.emit(
   "space.changed",
   {
    from:previous,

    to:target
   }
  );



  console.log(
   `
   🌌 Spatial Transition

   ${previous}
        ↓
   ${target}
   `
  );


  return true;

 }


}



export const spatialNavigator =
 new SpatialNavigator();