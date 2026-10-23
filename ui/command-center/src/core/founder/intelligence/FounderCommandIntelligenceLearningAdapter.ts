import type {
    FounderCommandIntelligenceMemoryRecord
}
from "./FounderCommandIntelligenceMemoryBridge";


export interface FounderCommandLearningResult {

    learningId: string;

    commandId: string;

    improvementScore: number;

    createdAt: number;

}



export class FounderCommandIntelligenceLearningAdapter {


    static learn(
        memory: FounderCommandIntelligenceMemoryRecord
    ): FounderCommandLearningResult {


        return {

            learningId:
                crypto.randomUUID(),


            commandId:
                memory.commandId,


            improvementScore:
                memory.confidence,


            createdAt:
                Date.now()

        };

    }

}
