import type {
    GovernanceInsight
} from "../../GovernanceInsight";


import {
    decisionTraceRegistry
} from "../trace";



export class DecisionMemoryInsightAdapter {



    generate():
        GovernanceInsight[] {


        const traces =
            decisionTraceRegistry
                .getAll();



        return traces.map(
            trace => ({

                id:
                    trace.id,


                source:
                    "DecisionMemory",


                category:
                    "ARCHITECTURE_DECISION",


                description:
                    `${trace.action}: ${trace.decision.id} - ${trace.reason}`,


                confidence:
                    trace.decision.status === "approved"
                    ?
                    1
                    :
                    0.5,


                timestamp:
                    trace.timestamp


            })
        );


    }


}



export const decisionMemoryInsightAdapter =
    new DecisionMemoryInsightAdapter();

