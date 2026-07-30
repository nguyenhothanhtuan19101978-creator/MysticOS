import type { DecisionHandoff }
from "./FounderIntelligenceDecisionHandoff";


export interface CommandPreview {

    title: string;

    description: string;

    sourceInsight: string;

    generatedAt: number;
}



export class FounderIntelligenceCommandPreview {



    static create(
        handoff: DecisionHandoff
    ): CommandPreview {


        return {

            title:
                "Potential Founder Action",

            description:
                handoff.summary,

            sourceInsight:
                handoff.insightId,

            generatedAt:
                Date.now()
        };
    }
}
