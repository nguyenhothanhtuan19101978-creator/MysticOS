import type {
    FounderCommandIntelligenceInsight
}
from "./FounderCommandIntelligenceContract";


export interface FounderCommandIntelligenceMemoryRecord {

    memoryId: string;

    commandId: string;

    insightCategory: string;

    confidence: number;

    createdAt: number;

}



export class FounderCommandIntelligenceMemoryBridge {


    static store(
        insight: FounderCommandIntelligenceInsight
    ): FounderCommandIntelligenceMemoryRecord {


        return {

            memoryId:
                crypto.randomUUID(),


            commandId:
                insight.commandId,


            insightCategory:
                insight.category,


            confidence:
                insight.confidence,


            createdAt:
                Date.now()

        };

    }

}
