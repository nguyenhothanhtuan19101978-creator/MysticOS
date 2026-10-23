import {
    memoryEvolutionSupervisor
} from "./MemoryEvolutionSupervisor";


import {
    runtimeEvolutionEngine
} from "../../../../runtime/RuntimeEvolutionEngine";


import {
    runtimeSelfEvolutionLoop
} from "../../../../runtime/RuntimeSelfEvolutionLoop";




export interface EvolutionBridgeResult {


    executed:boolean;


    reason:string;


    improvement:number;


    timestamp:number;


}




export class MemoryEvolutionRuntimeBridge {



    /**
     * Execute memory driven evolution
     */
    execute():

    EvolutionBridgeResult {



        const report =
            memoryEvolutionSupervisor
            .cycle();



        const decision =
            report.decision;



        if(
            decision.action !== "EVOLVE"
        ){


            return {


                executed:false,


                reason:
                decision.reason,


                improvement:
                0,


                timestamp:
                Date.now()


            };


        }




        const proposal =
            runtimeEvolutionEngine
            .propose(


                "CAPABILITY",


                "Memory driven runtime evolution",


                "Evolution triggered by memory intelligence supervisor.",


                decision.confidence


            );





        runtimeEvolutionEngine
            .apply(
                proposal.id
            );




        const cycle =
            runtimeSelfEvolutionLoop
            .cycle();





        return {


            executed:true,


            reason:
            "Runtime evolution cycle completed",


            improvement:
            cycle.improvement,


            timestamp:
            Date.now()


        };



    }






    status(){


        return {


            runtime:

                runtimeSelfEvolutionLoop
                .status(),


            engine:

                runtimeEvolutionEngine
                .status()


        };


    }



}



export const memoryEvolutionRuntimeBridge =
    new MemoryEvolutionRuntimeBridge();