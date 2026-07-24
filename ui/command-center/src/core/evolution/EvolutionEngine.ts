// src/core/evolution/EvolutionEngine.ts


import type {

    Capability

}

from "./Capability";


import type {

    Improvement

}

from "./Improvement";





export class EvolutionEngine {



private capabilities:

Capability[]

=

[];





private improvements:

Improvement[]

=

[];





addCapability(

    capability:Capability

){


    this.capabilities.push(

        capability

    );


}





improve(

    improvement:Improvement

){


    this.improvements.push(

        improvement

    );


}





evolve(){



    return {


        capabilities:

        this.capabilities.length,



        improvements:

        this.improvements.length,



        timestamp:

        Date.now()



    };



}





capabilitiesList(){

    return [

        ...this.capabilities

    ];

}





improvementsList(){

    return [

        ...this.improvements

    ];

}



}