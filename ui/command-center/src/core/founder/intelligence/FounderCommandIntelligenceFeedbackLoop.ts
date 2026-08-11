import type {
    FounderCommandLearningResult
}
from "./FounderCommandIntelligenceLearningAdapter";


export interface FounderCommandIntelligenceFeedback {

    feedbackId: string;

    commandId: string;

    learningScore: number;

    accepted: boolean;

    createdAt: number;

}



export class FounderCommandIntelligenceFeedbackLoop {


    static process(
        learning: FounderCommandLearningResult
    ): FounderCommandIntelligenceFeedback {


        return {

            feedbackId:
                crypto.randomUUID(),


            commandId:
                learning.commandId,


            learningScore:
                learning.improvementScore,


            accepted:
                true,


            createdAt:
                Date.now()

        };

    }

}
