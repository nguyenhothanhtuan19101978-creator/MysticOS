import {
    architectureDecisionRegistry
} from "../DecisionRegistry";


import type {
    DecisionMemorySnapshot
} from "./DecisionMemorySnapshot";



export class DecisionMemoryRuntime {



    snapshot():
        DecisionMemorySnapshot {


        const decisions =
            architectureDecisionRegistry
                .getAll();



        return {

            timestamp:
                Date.now(),


            totalDecisions:
                decisions.length,


            approvedDecisions:
                decisions.filter(
                    decision =>
                        decision.status === "approved"
                ).length,


            deprecatedDecisions:
                decisions.filter(
                    decision =>
                        decision.status === "deprecated"
                ).length,


            rejectedDecisions:
                decisions.filter(
                    decision =>
                        decision.status === "rejected"
                ).length,


            decisions

        };


    }


}



export const decisionMemoryRuntime =
    new DecisionMemoryRuntime();

