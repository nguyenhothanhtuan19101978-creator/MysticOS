import type {
    MysticOSArchitectDecisionEvidence
} from "./MysticOSArchitectDecisionEvidence";

import type {
    MysticOSArchitectGovernanceHandoff
} from "./MysticOSArchitectGovernanceHandoff";

export class MysticOSArchitectGovernanceHandoffBuilder {

    build(
        evidence:MysticOSArchitectDecisionEvidence
    ):MysticOSArchitectGovernanceHandoff {

        if (
            !evidence.sealed
        ){

            throw new Error(
                "Decision evidence must be sealed."
            );

        }

        if (
            !evidence.governanceRequired
        ){

            throw new Error(
                "Governance handoff requires governance flag."
            );

        }

        return {

            handoffId:
                evidence.evidencePackageId +
                "-handoff-" +
                Date.now(),

            evidencePackageId:
                evidence.evidencePackageId,

            pairId:
                evidence.pairId,

            proposalId:
                evidence.proposalId,

            governanceReason:
                evidence.rationale,

            evidenceIds:
                [
                    ...evidence.evidenceIds
                ],

            conditions:
                [
                    ...evidence.conditions
                ],

            unresolvedQuestions:
                [
                    ...evidence.unresolvedQuestions
                ],

            arbitrationRequired:
                evidence.constitutionalArbitrationRequired,

            founderIntentVerificationRequired:
                evidence.founderIntentVerificationRequired,

            architectAuthority:
                "ADVISORY_ONLY",

            executionAuthorized:
                false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
