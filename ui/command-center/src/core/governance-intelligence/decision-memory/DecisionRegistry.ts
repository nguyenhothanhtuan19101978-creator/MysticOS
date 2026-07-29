import type {
    ArchitectureDecision
} from "./ArchitectureDecision";


import {
    decisionMemoryEventBus
} from "./events/DecisionMemoryEventBus";



export class DecisionRegistry {



    private decisions:
        ArchitectureDecision[];



    constructor(){

        this.decisions = [];

    }




    register(
        decision: ArchitectureDecision
    ): void {


        this.decisions.push(
            decision
        );



        decisionMemoryEventBus.publish({

            id:
                crypto.randomUUID(),


            type:
                "DECISION_CREATED",


            decision,


            timestamp:
                Date.now(),


            source:
                "DecisionRegistry"

        });


    }





    findByTarget(
        target: string
    ): ArchitectureDecision[] {


        return this.decisions.filter(
            decision =>
                decision.target === target
        );

    }





    getAll():
        ArchitectureDecision[] {


        return [
            ...this.decisions
        ];

    }





    clear(): void {


        this.decisions = [];

    }


}



export const architectureDecisionRegistry =
    new DecisionRegistry();

