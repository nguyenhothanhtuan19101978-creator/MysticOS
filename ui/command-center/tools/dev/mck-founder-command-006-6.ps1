$target = "src/core/founder/intelligence/FounderCommandIntelligenceFeedbackLoop.ts"

$content = @'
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
'@


Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8


Write-Host "MCK-FOUNDER-COMMAND-006.6 materialized"