import type {
    MysticOSArchitectDissent
} from "../adversarial/MysticOSArchitectDissent";

import type {
    MysticOSArchitectDissentResolution
} from "./MysticOSArchitectDissentResolution";

export class MysticOSArchitectDissentResolutionEngine {

    resolve(
        dissent:MysticOSArchitectDissent,
        additionalEvidenceIds:string[] = []
    ):MysticOSArchitectDissentResolution {

        if (
            !dissent.sealed
        ){

            throw new Error(
                "Unsealed dissent cannot be resolved."
            );

        }

        const evidenceIds =
            [
                ...new Set(
                    [
                        ...dissent.evidenceIds,
                        ...additionalEvidenceIds
                    ]
                )
            ];

        if (
            dissent.severity ===
            "CRITICAL"
        ){

            return {

                resolutionId:
                    dissent.dissentId +
                    "-resolution-" +
                    Date.now(),

                pairId:
                    dissent.pairId,

                dissentId:
                    dissent.dissentId,

                status:
                    "ARBITRATION_REQUIRED",

                acceptedProposition:
                    null,

                rejectedProposition:
                    null,

                evidenceIds,

                unresolvedQuestions:
                    [
                        "Critical dissent requires constitutional arbitration."
                    ],

                conditions:[],

                rationale:
                    "Critical disagreement cannot be closed by the architect pair alone.",

                confidence:
                    100,

                arbitrationRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            evidenceIds.length ===
            0
        ){

            return {

                resolutionId:
                    dissent.dissentId +
                    "-resolution-" +
                    Date.now(),

                pairId:
                    dissent.pairId,

                dissentId:
                    dissent.dissentId,

                status:
                    "UNCERTAIN",

                acceptedProposition:
                    null,

                rejectedProposition:
                    null,

                evidenceIds:[],

                unresolvedQuestions:
                    [
                        "No authoritative evidence is available to resolve the dissent."
                    ],

                conditions:[],

                rationale:
                    "The system must not manufacture consensus without evidence.",

                confidence:
                    0,

                arbitrationRequired:
                    false,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        if (
            dissent.severity ===
            "HIGH"
        ){

            return {

                resolutionId:
                    dissent.dissentId +
                    "-resolution-" +
                    Date.now(),

                pairId:
                    dissent.pairId,

                dissentId:
                    dissent.dissentId,

                status:
                    "CONDITIONAL",

                acceptedProposition:
                    "Proceed only under explicitly verified risk controls.",

                rejectedProposition:
                    null,

                evidenceIds,

                unresolvedQuestions:
                    [
                        "Validate all challenger risks before execution."
                    ],

                conditions:
                    [
                        "Reality evidence must remain current.",
                        "Rollback capability must be verified.",
                        "Governance review remains mandatory."
                    ],

                rationale:
                    "High dissent permits a conditional synthesis but does not eliminate the opposing reasoning trace.",

                confidence:
                    75,

                arbitrationRequired:
                    true,

                createdAt:
                    Date.now(),

                sealed:true

            };

        }

        return {

            resolutionId:
                dissent.dissentId +
                "-resolution-" +
                Date.now(),

            pairId:
                dissent.pairId,

            dissentId:
                dissent.dissentId,

            status:
                "RESOLVED",

            acceptedProposition:
                "Proceed with the advocate proposition while preserving challenger observations.",

            rejectedProposition:
                null,

            evidenceIds,

            unresolvedQuestions:[],

            conditions:
                dissent.severity ===
                "MEDIUM"

                    ? [
                        "Monitor identified challenger risks."
                    ]

                    : [],

            rationale:
                "The available evidence supports a bounded resolution while retaining dissent provenance.",

            confidence:
                dissent.severity ===
                "MEDIUM"
                    ? 72
                    : 84,

            arbitrationRequired:false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
