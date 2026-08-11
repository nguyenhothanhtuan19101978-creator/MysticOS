import type {
    FounderCommandIntelligenceFeedback
}
from "./FounderCommandIntelligenceFeedbackLoop";


export interface FounderCommandIntelligenceEvaluation {

    evaluationId: string;

    commandId: string;

    score: number;

    accepted: boolean;

    reason: string;

    evaluatedAt: number;

}



export class FounderCommandIntelligenceEvaluationEngine {


    static evaluate(
        feedback: FounderCommandIntelligenceFeedback
    ): FounderCommandIntelligenceEvaluation {


        const score =
            Math.max(
                0,
                Math.min(
                    1,
                    feedback.learningScore
                )
            );


        return {

            evaluationId:
                crypto.randomUUID(),

            commandId:
                feedback.commandId,

            score,

            accepted:
                feedback.accepted && score >= 0.5,

            reason:
                score >= 0.5
                    ? "Intelligence feedback accepted"
                    : "Intelligence feedback requires further learning",

            evaluatedAt:
                Date.now()

        };

    }

}
