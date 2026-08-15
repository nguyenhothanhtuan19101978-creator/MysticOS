import type {
    MysticOSArchitectArgument
} from "./MysticOSArchitectArgument";

import type {
    MysticOSArchitectDissent,
    MysticOSArchitectDissentSeverity
} from "./MysticOSArchitectDissent";

export class MysticOSArchitectAdversarialReasoningEngine {

    analyze(
        advocate:MysticOSArchitectArgument,
        challenger:MysticOSArchitectArgument,
        propositionId:string
    ):MysticOSArchitectDissent {

        if (
            advocate.pairId !==
            challenger.pairId
        ){

            throw new Error(
                "Architect arguments must belong to the same pair."
            );

        }

        if (
            advocate.role !==
            "ADVOCATE"
        ){

            throw new Error(
                "First argument must belong to ADVOCATE."
            );

        }

        if (
            challenger.role !==
            "CHALLENGER"
        ){

            throw new Error(
                "Second argument must belong to CHALLENGER."
            );

        }

        const assumptionConflict =
            advocate.assumptions.some(
                assumption =>
                    challenger.risks.includes(
                        assumption
                    )
            );

        const evidenceConflict =
            advocate.supportingEvidenceIds.some(
                evidence =>
                    !challenger.supportingEvidenceIds.includes(
                        evidence
                    )
            );

        const conflictDetected =
            assumptionConflict ||
            evidenceConflict ||
            challenger.risks.length >
            0;

        let severity:
            MysticOSArchitectDissentSeverity;

        if (
            !conflictDetected
        ){

            severity =
                "LOW";

        }
        else if (
            challenger.risks.length >=
            3
        ){

            severity =
                "CRITICAL";

        }
        else if (
            challenger.risks.length >=
            2
        ){

            severity =
                "HIGH";

        }
        else {

            severity =
                "MEDIUM";

        }

        const unresolved =
            severity !==
            "LOW";

        return {

            dissentId:
                propositionId +
                "-dissent-" +
                Date.now(),

            pairId:
                advocate.pairId,

            propositionId,

            advocateArgumentId:
                advocate.argumentId,

            challengerArgumentId:
                challenger.argumentId,

            severity,

            conflict:
                conflictDetected
                    ? "Advocate proposition contains assumptions or risks challenged by the opposing architect."
                    : "No material conflict detected.",

            counterexample:
                challenger.risks.length > 0
                    ? challenger.risks.join(
                        " | "
                    )
                    : "No counterexample identified.",

            evidenceIds:
                [
                    ...advocate.supportingEvidenceIds,
                    ...challenger.supportingEvidenceIds
                ],

            unresolved,

            requiresArbitration:
                severity ===
                "HIGH" ||
                severity ===
                "CRITICAL",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
