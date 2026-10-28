// src/ui/temple/awareness/TempleSelfAwareness.ts


import type {

    AwarenessState

} from "./AwarenessState";



import {

    AwarenessMonitor

} from "./AwarenessMonitor";





export class TempleSelfAwareness {



    private monitor =

    new AwarenessMonitor();





    private state?:

    AwarenessState;





    awaken(

        templeId:string

    ){


        this.state =

        this.monitor.analyze(

            templeId

        );


        return this.state;


    }





    getState(){


        return this.state;


    }


}