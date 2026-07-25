// src/core/cognitive/CognitiveCoordinator.ts


import {

    cognitiveCycle

}

from "./CognitiveCycle";



import type {

    CognitiveState

}

from "./CognitiveState";





export class CognitiveCoordinator {



    private state:CognitiveState = {


        active:false,


        cycles:0,


        lastCycle:0,


        status:"INITIALIZED"


    };





    activate(){


        cognitiveCycle.start();



        this.state.active = true;


        this.state.status =

        "RUNNING";


        this.state.cycles++;


        this.state.lastCycle =

        Date.now();


    }





    deactivate(){


        cognitiveCycle.stop();



        this.state.active = false;


        this.state.status =

        "STOPPED";


    }





    getState(){


        return this.state;


    }



}





export const cognitiveCoordinator =

new CognitiveCoordinator();