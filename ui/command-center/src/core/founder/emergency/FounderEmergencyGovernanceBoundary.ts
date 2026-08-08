import type {
    FounderEmergencyProtectionStrategy
} from "./FounderEmergencyProtectionDecisionEngine";


export interface FounderEmergencyGovernanceResult {

    allowed: boolean;

    strategy:
        FounderEmergencyProtectionStrategy["strategy"];

    reason: string;

    authority:
        "FOUNDER";

    timestamp: number;
}


export class FounderEmergencyGovernanceBoundary {


    evaluate(
        strategy:
            FounderEmergencyProtectionStrategy
    ):
        FounderEmergencyGovernanceResult {


        const allowedStrategies = [

            "MONITOR",

            "PROTECT",

            "PRESERVE_CONTINUITY"

        ];


        const allowed =
            allowedStrategies.includes(
                strategy.strategy
            );


        return {

            allowed,

            strategy:
                strategy.strategy,

            reason:
                allowed

                    ? "Emergency protection governance accepted"

                    : "Emergency protection action rejected",

            authority:
                "FOUNDER",

            timestamp:
                Date.now()
        };
    }
}