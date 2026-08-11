import type {
    FounderCommandIntelligenceInsight
}
from "./FounderCommandIntelligenceContract";


export interface FounderCommandIntelligenceEvidence {

    evidenceId: string;

    insight: FounderCommandIntelligenceInsight;

    createdAt: number;

}



export class FounderCommandIntelligenceEvidenceAdapter {


    static create(
        insight: FounderCommandIntelligenceInsight
    ): FounderCommandIntelligenceEvidence {


        return {

            evidenceId:
                crypto.randomUUID(),


            insight,


            createdAt:
                Date.now()

        };

    }

}
