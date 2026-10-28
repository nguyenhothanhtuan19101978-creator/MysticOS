// src/ui/temple/autonomy/TempleGrowthEngine.ts


import type {

    GrowthDecision

} from "./GrowthDecision";



import type {

    CapabilityEvolution

} from "./CapabilityEvolution";





export class TempleGrowthEngine {



    private decisions:

    GrowthDecision[] = [];



    private capabilities:

    CapabilityEvolution[] = [];





    decide(

        roomId:string,

        reason:string

    ){



        const decision:GrowthDecision = {


            roomId,


            reason,


            action:

                "EXPAND_CAPABILITY",


            priority:

                "HIGH"


        };



        this.decisions.push(

            decision

        );



        return decision;


    }





    evolveCapability(

        roomId:string,

        capability:string

    ){



        const evolution:CapabilityEvolution = {


            roomId,


            capability,


            level:

                1,


            status:

                "EVOLVING"


        };



        this.capabilities.push(

            evolution

        );



        return evolution;


    }





    getDecisions(){


        return this.decisions;


    }





    getCapabilities(){


        return this.capabilities;


    }


}