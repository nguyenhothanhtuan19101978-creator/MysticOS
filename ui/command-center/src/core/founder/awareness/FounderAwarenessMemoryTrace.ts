import type {
    FounderInsight
}
from "./FounderInsight";


import {
    memoryGateway
}
from "../../ai/memory/governance/MemoryGateway";




export class FounderAwarenessMemoryTrace {


    record(
        insight: FounderInsight
    ): void {



        memoryGateway.remember(

            "FOUNDER_AWARENESS_TRACE",

            "FOUNDER",

            {


                id:
                    insight.id,


                agentId:
                    "FOUNDER",


                category:
                    "insight",


                source:
                    "founder_awareness",


                content:
                {
                    summary:
                        insight.summary,


                    insight

                },


                importance:
                    0.8,


                confidence:
                    0.9,


                createdAt:
                    insight.timestamp,


                updatedAt:
                    insight.timestamp


            }

        );


    }


}
