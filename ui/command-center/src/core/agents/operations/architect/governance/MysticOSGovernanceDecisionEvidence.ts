import type {
    MysticOSGovernanceDecisionRecord
} from "./MysticOSGovernanceDecision";

export interface MysticOSGovernanceDecisionEvidence {

    decisionId:string;

    pairId:string;

    decision:string;

    reason:string;

    confidence:number;

    executionPermitted:boolean;

    dissentPresent:boolean;

    evidenceIds:string[];

    sealed:boolean;

    generatedAt:number;

}

export class MysticOSGovernanceDecisionEvidenceFactory {

    create(
        decision:MysticOSGovernanceDecisionRecord
    ):MysticOSGovernanceDecisionEvidence {

        if (
            !decision.sealed
        ){

            throw new Error(
                "Only sealed decisions can become governance evidence."
            );

        }

        return {

            decisionId:
                decision.decisionId,

            pairId:
                decision.pairId,

            decision:
                decision.decision,

            reason:
                decision.reason,

            confidence:
                decision.confidence,

            executionPermitted:
                decision.executionPermitted,

            dissentPresent:
                decision.dissentPresent,

            evidenceIds:[
                ...decision.evidenceIds
            ],

            sealed:true,

            generatedAt:
                Date.now()

        };

    }

}
