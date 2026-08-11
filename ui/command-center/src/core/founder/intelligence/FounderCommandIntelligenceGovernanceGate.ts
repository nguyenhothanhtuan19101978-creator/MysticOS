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
