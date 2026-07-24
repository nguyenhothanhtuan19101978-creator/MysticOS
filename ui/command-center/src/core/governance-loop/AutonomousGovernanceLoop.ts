// src/core/governance-loop/AutonomousGovernanceLoop.ts


import {

    CycleMonitor

}

from "./CycleMonitor";


import {

    LoopController

}

from "./LoopController";


import type {

    GovernanceCycle

}

from "./GovernanceCycle";





export class AutonomousGovernanceLoop {



private monitor:

CycleMonitor;



private controller:

LoopController;





constructor(){


    this.monitor =

        new CycleMonitor();



    this.controller =

        new LoopController();



}





start(

    cycle:GovernanceCycle

){


    this.controller.start();



    this.monitor.track(

        cycle

    );


}





stop(){


    this.controller.stop();


}





status(){



    return {


        running:

        this.controller.isRunning(),



        cycles:

        this.monitor.all()



    };



}



}