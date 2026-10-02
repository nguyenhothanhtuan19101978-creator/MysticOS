import type {
  StrategicAwarenessSurface
} from "./StrategicAwarenessSurfaceContract";


import type {
  StrategicAwarenessSurfaceSignal,
  StrategicAwarenessSurfaceListener
} from "./StrategicAwarenessSurfaceSignalContract";


import {
  strategicAwarenessSurfaceProvider
} from "./StrategicAwarenessSurfaceProvider";


import {
  strategicPlanningWorldStateProjectionSignal
} from "./StrategicPlanningWorldStateProjectionSignal";



export class StrategicAwarenessSurfaceSignalImpl
implements StrategicAwarenessSurfaceSignal {


private listeners:
StrategicAwarenessSurfaceListener[] = [];


private unsubscribeProjection:
(() => void) | undefined;


private started = false;



subscribe(
  listener: StrategicAwarenessSurfaceListener
): () => void {


  this.listeners.push(
    listener
  );


  this.start();


  listener(
    this.getSnapshot()
  );


  return () => {


    this.listeners =
      this.listeners.filter(
        item =>
        item !== listener
      );


    this.stopIfUnused();

  };

}



getSnapshot():
StrategicAwarenessSurface {


  return strategicAwarenessSurfaceProvider.getSurface();


}



private start(): void {


  if(this.started){

    return;

  }


  this.started = true;


  this.unsubscribeProjection =
    strategicPlanningWorldStateProjectionSignal.subscribe(
      () => {


        const surface =
          this.getSnapshot();



        this.listeners.forEach(
          listener =>
          listener(surface)
        );


      }
    );

}



private stopIfUnused(): void {


  if(this.listeners.length > 0){

    return;

  }



  if(this.unsubscribeProjection){

    this.unsubscribeProjection();

    this.unsubscribeProjection =
      undefined;

  }


  this.started = false;

}

}



export const strategicAwarenessSurfaceSignal =
new StrategicAwarenessSurfaceSignalImpl();

