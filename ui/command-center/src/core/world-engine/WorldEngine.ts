import type { WorldSnapshot } from "./WorldSnapshot";
// src/core/world-engine/WorldEngine.ts


import type {

    SpatialObject

}

from "./SpatialObject";


import type {

    CivilizationZone

}

from "./CivilizationZone";


import type {

    WorldEvent

}

from "./WorldEvent";





export class WorldEngine {



private objects:

SpatialObject[]

=

[];




private zones:

CivilizationZone[]

=

[];




private events:

WorldEvent[]

=

[];





addObject(

    object:SpatialObject

){


    this.objects.push(object);


}





addZone(

    zone:CivilizationZone

){


    this.zones.push(zone);


}





emitEvent(

    event:WorldEvent

){


    this.events.push(event);


}





snapshot():
    WorldSnapshot {
    return {
      objects: [...this.objects],
      zones: [...this.zones],
      events: [...this.events],
      timestamp: Date.now(),
    };
  }

  state(){


    return {


        objects:this.objects.length,


        zones:this.zones.length,


        events:this.events.length,


        timestamp:Date.now()



    };


}



}