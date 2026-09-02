import {
    StrategicAwarenessCouncilDecisionIntelligenceAdapter,
} from "../../world/constitution/strategic-awareness/StrategicAwarenessCouncilDecisionIntelligenceAdapter";


import type {
    StrategicAwarenessCouncilDecisionContext,
} from "../../world/constitution/strategic-awareness/StrategicAwarenessCouncilDecisionContext";


import {
    CouncilDecisionHistory,
} from "../CouncilDecisionHistory";


import {
    councilConsultationChannelRuntime,
} from "../../bicanh/consultation/channel/CouncilConsultationChannelRuntime";



export interface CouncilAutonomousDecisionLoopRequest {

    workId: string;

    requester: string;

    checkpoint: string;

    question: string;

    recommendation:
        | "PROCEED"
        | "REJECT"
        | "DEFER";

    confidence: number;

    evidence: unknown[];

}



export interface CouncilAutonomousDecisionLoopResult {

    decision: string;

    reason: string;

    remembered: boolean;

    timestamp: number;

}



export class CouncilAutonomousDecisionLoop {


    private readonly intelligence =
        new StrategicAwarenessCouncilDecisionIntelligenceAdapter();


    private readonly history =
        new CouncilDecisionHistory();



    async execute(
        request:
            CouncilAutonomousDecisionLoopRequest,
    ):
    Promise<CouncilAutonomousDecisionLoopResult> {



        /*
         * Ensure Council ↔ Bí Cảnh channel exists.
         */

        councilConsultationChannelRuntime.start();



        const context:
            StrategicAwarenessCouncilDecisionContext =
        {

            checkpoint:
                request.checkpoint,


            recommendation:
                request.recommendation,


            confidence:
                request.confidence,


            evidence:
                request.evidence,


        } as StrategicAwarenessCouncilDecisionContext;



        const intelligenceResult =
            this.intelligence.analyzeDecision(
                context,
            );



        const decision =
            intelligenceResult.decisionRecommendation;



        const reason =
            `Strategic awareness evaluated ${request.checkpoint}`;



        this.history.record({

            id:
                `${request.workId}-${Date.now()}`,

            decision,

            reason,

            timestamp:
                Date.now(),

        });



        return {


            decision,

            reason,


            remembered:
                true,


            timestamp:
                Date.now(),

        };

    }



    getHistory():

    CouncilDecisionHistory {

        return this.history;

    }


}