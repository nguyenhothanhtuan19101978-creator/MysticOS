// src/core/world-simulation/WorldSimulationEngine.ts


import {

    SimulationClock

}

from "./SimulationClock";


import type {

    SimulationEvent

}

from "./SimulationEvent";


import type {

    SimulationState

}

from "./SimulationState";





export class WorldSimulationEngine {



private clock:

SimulationClock;



private events:

SimulationEvent[]

=

[];





constructor(){


    this.clock =

        new SimulationClock();



}





addEvent(

    event:SimulationEvent

){


    this.events.push(event);


}





tick(){



    const currentTick =

        this.clock.advance();





    return {


        tick:

        currentTick,



        events:

        this.events.filter(

            event =>

            event.tick === currentTick

        )



    };


}





state(

    worldId:string

):SimulationState {



    return {


        worldId,


        tick:

        this.clock.current(),


        running:true,


        speed:1,


        timestamp:

        Date.now()



    };



}



}