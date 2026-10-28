$target = "src/core/founder/intelligence/FounderCommandIntelligenceLearningAdapter.ts"

$content = @'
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
'@


Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8


Write-Host "MCK-FOUNDER-COMMAND-006.5 materialized"