// src/core/governance-loop/CycleMonitor.ts


import type {

    GovernanceCycle

}

from "./GovernanceCycle";





export class CycleMonitor {



private cycles:

GovernanceCycle[]

=

[];





track(

    cycle:GovernanceCycle

){


    this.cycles.push(

        cycle

    );


}





active(){

    return this.cycles.filter(

        item =>

        item.status === "running"

    );

}





all(){

    return [

        ...this.cycles

    ];

}



}