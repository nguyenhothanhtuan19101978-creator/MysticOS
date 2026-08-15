import type {
    MysticOSArchitectDissent
} from "../adversarial/MysticOSArchitectDissent";

import type {
    MysticOSArchitectDissentResolution
} from "../resolution/MysticOSArchitectDissentResolution";

import type {
    MysticOSArchitectConsensus
} from "../resolution/MysticOSArchitectConsensus";

import type {
    MysticOSArchitectDecisionEvidence
} from "./MysticOSArchitectDecisionEvidence";

export class MysticOSArchitectDecisionEvidenceBuilder {

    build(
        dissent:MysticOSArchitectDissent,
        resolution:MysticOSArchitectDissentResolution,
        consensus:MysticOSArchitectConsensus | null
    ):MysticOSArchitectDecisionEvidence {

        if (
            !dissent.sealed ||
            !resolution.sealed
        ){

            throw new Error(
                "Dissent and resolution must be sealed."
            );

        }

        if (
            consensus !== null &&
            !consensus.sealed
        ){

            throw new Error(
                "Consensus must be sealed."
            );

        }

        if (
            resolution.dissentId !==
            dissent.dissentId
        ){

            throw new Error(
                "Resolution provenance does not match dissent."
            );

        }

        if (
            consensus !== null &&
            consensus.resolutionId !==
            resolution.resolutionId
        ){

            throw new Error(
                "Consensus provenance does not match resolution."
            );

        }

        const evidenceIds =
            [
                ...new Set(
                    [
                        ...dissent.evidenceIds,
                        ...resolution.evidenceIds,
                        ...(consensus?.supportingEvidenceIds ?? [])
                    ]
                )
            ];

        const arbitrationRequired =
            resolution.arbitrationRequired ||
            resolution.status ===
            "ARBITRATION_REQUIRED";

        const unresolvedQuestions =
            [
                ...resolution.unresolvedQuestions
            ];

        return {

            evidencePackageId:
                dissent.dissentId +
                "-evidence-" +
                Date.now(),

            pairId:
                dissent.pairId,

            proposalId:
                dissent.propositionId,

            advocateArgumentId:
                dissent.advocateArgumentId,

            challengerArgumentId:
                dissent.challengerArgumentId,

            dissentId:
                dissent.dissentId,

            resolutionId:
                resolution.resolutionId,

            consensusId:
                consensus?.consensusId ??
                null,

            evidenceIds,

            conditions:
                [
                    ...resolution.conditions
                ],

            unresolvedQuestions,

            dissentPreserved:
                true,

            governanceRequired:
                true,

            constitutionalArbitrationRequired:
                arbitrationRequired,

            founderIntentVerificationRequired:
                arbitrationRequired ||
                resolution.status ===
                "UNCERTAIN",

            rationale:
                resolution.rationale,

            confidence:
                resolution.confidence,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
