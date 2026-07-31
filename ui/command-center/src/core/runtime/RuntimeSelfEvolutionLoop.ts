// src/core/runtime/RuntimeSelfEvolutionLoop.ts


/**
 * Runtime Self Evolution Loop
 *
 * MCK-002.6.1
 *
 * Continuous self-evolution cycle.
 */



import {
    runtimeEvolutionOrchestrator
} from "./RuntimeEvolutionOrchestrator";







export type SelfEvolutionState =

    | "STOPPED"

    | "RUNNING"

    | "EVALUATING"

    | "EVOLVING"

    | "COMPLETED"

    | "FAILED";







export interface EvolutionCycleResult {


    id:string;


    state:
        SelfEvolutionState;


    improvement:number;


    timestamp:number;


}







export class RuntimeSelfEvolutionLoop {



    private state:
        SelfEvolutionState =
        "STOPPED";



    private cycles:
        EvolutionCycleResult[] =
        [];



    private running =
        false;







    /**
     * Start evolution loop
     */
    start():void {


        if(this.running){

            return;

        }



        this.running = true;


        this.state =
            "RUNNING";


    }







    /**
     * Stop evolution loop
     */
    stop():void {


        this.running = false;


        this.state =
            "STOPPED";


    }







    /**
     * Execute one evolution cycle
     */
    cycle():

    EvolutionCycleResult {



        if(!this.running){


            this.start();

        }



        try {



            this.state =
                "EVALUATING";



            const report =
                runtimeEvolutionOrchestrator
                    .runCycle();




            this.state =
                "EVOLVING";



            const result:
            EvolutionCycleResult = {



                id:
                    report.id,



                state:
                    "COMPLETED",



                improvement:
                    report.improvements,



                timestamp:
                    Date.now()


            };



            this.cycles.push(
                result
            );



            this.state =
                "COMPLETED";



            return result;



        }

        catch(error){



            this.state =
                "FAILED";


            throw error;


        }


    }







    /**
     * Evaluate evolution
     */
    evaluate(){


        return {


            cycles:
                this.cycles.length,


            state:
                this.state,


            evolving:

                this.cycles.length > 0


        };


    }







    /**
     * Status
     */
    status(){


        return {


            state:
                this.state,


            running:
                this.running,


            cycles:
                this.cycles.length


        };


    }







    /**
     * History
     */
    history():

    EvolutionCycleResult[] {


        return [

            ...this.cycles

        ];

    }


}







export const runtimeSelfEvolutionLoop =
    new RuntimeSelfEvolutionLoop();
