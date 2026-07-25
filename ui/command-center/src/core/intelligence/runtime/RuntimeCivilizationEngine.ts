// src/core/runtime/RuntimeCivilizationEngine.ts


/**
 * Runtime Civilization Engine
 *
 * MCK-002.4.4
 *
 * Coordinates runtime agents,
 * knowledge and collective intelligence.
 */



import {
    runtimeAgentNetwork
} from "./RuntimeAgentNetwork";


import {
    runtimeKnowledgeExchange
} from "./RuntimeKnowledgeExchange";


import {
    runtimeCollectiveDecision
} from "./RuntimeCollectiveDecision";







export type CivilizationState =

    | "INITIALIZING"

    | "ACTIVE"

    | "EVOLVING"

    | "STABLE"

    | "DEGRADED";







export interface CivilizationMetrics {


    agents:number;


    knowledge:number;


    decisions:number;


    cooperation:number;


    timestamp:number;


}







export interface CivilizationEvent {


    id:string;


    type:string;


    message:string;


    timestamp:number;


}







export class RuntimeCivilizationEngine {



    private state:
        CivilizationState =
        "INITIALIZING";



    private events:
        CivilizationEvent[] =
        [];







    /**
     * Activate civilization
     */
    activate():void {


        this.state =
            "ACTIVE";



        this.emit(

            "CIVILIZATION_STARTED",

            "Runtime Civilization Engine activated."

        );

    }







    /**
     * Analyze civilization
     */
    analyze():

    CivilizationMetrics {



        const network =
            runtimeAgentNetwork
                .status();



        const knowledge =
            runtimeKnowledgeExchange
                .status();



        const decisions =
            runtimeCollectiveDecision
                .status();





        const metrics:
        CivilizationMetrics = {


            agents:
                network.agents,


            knowledge:
                knowledge.knowledge,


            decisions:
                decisions.votes,


            cooperation:

                network.agents === 0

                ?

                0

                :

                (
                    knowledge.transfers
                    /
                    network.agents
                ),



            timestamp:
                Date.now()


        };



        this.evaluateState(
            metrics
        );



        return metrics;

    }







    /**
     * Update civilization state
     */
    private evaluateState(

        metrics:
        CivilizationMetrics

    ):void {



        if(
            metrics.agents > 0
            &&
            metrics.knowledge > 0
        ){


            this.state =
                "EVOLVING";


            return;

        }



        if(
            metrics.agents > 0
        ){


            this.state =
                "ACTIVE";


            return;

        }



        this.state =
            "STABLE";


    }







    /**
     * Emit civilization event
     */
    private emit(

        type:string,

        message:string

    ):void {



        this.events.push({


            id:
                crypto.randomUUID(),


            type,


            message,


            timestamp:
                Date.now()


        });


    }







    /**
     * Current state
     */
    status(){


        return {


            state:
                this.state,


            metrics:
                this.analyze(),


            events:
                this.events.length


        };


    }







    /**
     * Events history
     */
    history():

    CivilizationEvent[] {


        return [

            ...this.events

        ];

    }


}







export const runtimeCivilizationEngine =
    new RuntimeCivilizationEngine();