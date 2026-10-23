import type { LearningSignal }
from "./FounderCommandIntelligenceLearningFeedbackEngine";



export interface ReconstructedInsight {

    id: string;

    context: string;

    confidence:
        number;

    timestamp:
        number;
}



export class FounderCommandIntelligenceInsightReconstructor {



    reconstruct(
        signal: LearningSignal
    ): ReconstructedInsight {


        return {

            id:
                crypto.randomUUID(),

            context:
                `Command ${signal.sourceCommand} outcome ${signal.outcome}`,

            confidence:
                0.5,

            timestamp:
                Date.now()
        };
    }
}
