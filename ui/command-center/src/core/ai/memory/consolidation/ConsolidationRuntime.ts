import {
    ConsolidationEngine
} from "./ConsolidationEngine";



export interface ConsolidationRuntimeStatus {

    running:boolean;

    lastRun:number;

    processedAgents:number;

}



export class ConsolidationRuntime {



    private engine:
        ConsolidationEngine;



    private running:boolean = false;


    private lastRun:number = 0;


    private processedAgents:number = 0;



    constructor(){

        this.engine =
            new ConsolidationEngine();

    }





    start(){

        this.running = true;


        console.log(
            "🧠 Consolidation Runtime ONLINE"
        );

    }





    stop(){

        this.running = false;


        console.log(
            "🧠 Consolidation Runtime STOPPED"
        );

    }





    consolidate(
        agentId:string
    ){


        if(!this.running){

            return [];

        }



        const result =
            this.engine.consolidate(
                agentId
            );



        this.lastRun =
            Date.now();


        this.processedAgents++;



        return result;


    }





    status()
    :
    ConsolidationRuntimeStatus {


        return {

            running:
                this.running,


            lastRun:
                this.lastRun,


            processedAgents:
                this.processedAgents

        };


    }


}



export const consolidationRuntime =
    new ConsolidationRuntime();