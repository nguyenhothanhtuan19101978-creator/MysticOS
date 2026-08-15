import type {
    MysticOSArchitectRiskSignal
} from "./MysticOSArchitectRiskSignal";

import type {
    MysticOSArchitectRiskAssessment
} from "./MysticOSArchitectRiskAssessment";

export class MysticOSArchitectRiskAssessmentBoundary {

    assess(
        pairId:string,
        capabilityId:string,
        proposalId:string,
        signals:MysticOSArchitectRiskSignal[]
    ):MysticOSArchitectRiskAssessment {

        if (
            signals.some(
                signal =>
                    !signal.sealed
            )
        ){

            throw new Error(
                "Unsealed risk signals cannot enter assessment."
            );

        }

        const probability =
            signals.length === 0
                ? 0
                : signals.reduce(
                    (
                        total,
                        signal
                    ) =>
                        total +
                        signal.probability,
                    0
                ) /
                signals.length;

        const impact =
            signals.length === 0
                ? 0
                : Math.max(
                    ...signals.map(
                        signal =>
                            signal.impact
                    )
                );

        const level =
            signals.some(
                signal =>
                    signal.level ===
                    "CRITICAL"
            )
                ? "CRITICAL"
                : signals.some(
                    signal =>
                        signal.level ===
                        "HIGH"
                )
                    ? "HIGH"
                    : signals.some(
                        signal =>
                            signal.level ===
                            "MEDIUM"
                    )
                        ? "MEDIUM"
                        : "LOW";

        return {

            assessmentId:
                proposalId +
                "-risk-" +
                Date.now(),

            pairId,

            capabilityId,

            proposalId,

            signals:
                signals.map(
                    signal =>
                        signal.riskId
                ),

            aggregateProbability:
                probability,

            aggregateImpact:
                impact,

            level,

            mitigationRequired:
                level ===
                "HIGH" ||
                level ===
                "CRITICAL",

            governanceEscalationRequired:
                level ===
                "CRITICAL",

            sealed:true

        };

    }

    canProceed(
        assessment:MysticOSArchitectRiskAssessment,
        mitigationConfirmed:boolean
    ){

        if (
            !assessment.sealed
        ){

            throw new Error(
                "Unsealed risk assessment cannot authorize progression."
            );

        }

        if (
            assessment.level ===
            "CRITICAL"
        ){

            return {

                allowed:
                    mitigationConfirmed,

                reason:
                    mitigationConfirmed
                        ? "Critical risk has explicit mitigation."
                        : "Critical risk requires mitigation before progression."

            };

        }

        if (
            assessment.level ===
            "HIGH"
        ){

            return {

                allowed:
                    mitigationConfirmed,

                reason:
                    mitigationConfirmed
                        ? "High risk has explicit mitigation."
                        : "High risk requires mitigation."

            };

        }

        return {

            allowed:true,

            reason:
                "Risk level permits progression subject to normal governance."

        };

    }

}
