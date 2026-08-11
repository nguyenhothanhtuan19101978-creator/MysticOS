$target = "src/core/founder/intelligence/FounderCommandIntelligenceGovernanceGate.ts"

$content = @'
import type {
    FounderCommandIntelligenceEvaluation
}
from "./FounderCommandIntelligenceEvaluationEngine";


export interface FounderCommandIntelligenceGovernanceResult {

    commandId: string;

    approved: boolean;

    reason: string;

    timestamp: number;

}



export class FounderCommandIntelligenceGovernanceGate {


    static validate(
        evaluation: FounderCommandIntelligenceEvaluation
    ): FounderCommandIntelligenceGovernanceResult {


        return {

            commandId:
                evaluation.commandId,

            approved:
                evaluation.accepted,

            reason:
                evaluation.accepted
                    ? "Intelligence governance approved"
                    : "Intelligence governance rejected",

            timestamp:
                Date.now()

        };

    }

}
'@

Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8

Write-Host "MCK-FOUNDER-COMMAND-006.8 materialized"