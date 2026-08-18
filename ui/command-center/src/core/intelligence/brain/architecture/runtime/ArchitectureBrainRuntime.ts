/**
 * MCK-BRAIN-ARCH-001.1.1
 *
 * Architecture Brain Runtime
 */


import {
 ArchitectureIntelligenceCore
}
from "../ArchitectureIntelligenceCore";


import {
 ArchitectureObservationAdapter
}
from "./ArchitectureObservationAdapter";



export class ArchitectureBrainRuntime {



private brain =

new ArchitectureIntelligenceCore();



private adapter =

new ArchitectureObservationAdapter();





receiveEyeSignal(

 signal:
 Parameters<
 typeof this.adapter.adapt
 >[0]

)
{


 const observation =

 this.adapter.adapt(
  signal
 );



 return this.brain.process(

  observation

 );


}



}