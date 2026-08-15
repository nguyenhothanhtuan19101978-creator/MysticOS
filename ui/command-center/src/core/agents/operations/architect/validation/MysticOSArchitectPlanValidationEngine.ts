import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectPlanValidationResult
} from "./MysticOSArchitectPlanValidationResult";

import {
    MysticOSArchitectPlanValidationRules
} from "./MysticOSArchitectPlanValidationRules";

export class MysticOSArchitectPlanValidationEngine {

    private readonly rules:
        MysticOSArchitectPlanValidationRules;

    constructor(){

        this.rules =
            new MysticOSArchitectPlanValidationRules();

    }

    validate(
        plan:
            MysticOSArchitectPlan
    ):MysticOSArchitectPlanValidationResult {

        const findings =
            this.rules.validate(
                plan
            );

        const critical =
            findings.filter(
                finding =>
                    finding.severity ===
                    "CRITICAL" &&
                    !finding.passed
            );

        const warnings =
            findings.filter(
                finding =>
                    finding.severity ===
                    "WARNING" &&
                    !finding.passed
            );

        const riskScore =
            Math.min(
                100,
                critical.length * 40 +
                warnings.length * 10 +
                (
                    plan.riskLevel === "HIGH"
                        ? 30
                        : plan.riskLevel === "MEDIUM"
                            ? 15
                            : 0
                )
            );

        return {

            planId:
                plan.planId,

            valid:
                critical.length === 0,

            governanceEligible:
                critical.length === 0,

            findings,

            riskScore

        };

    }

}
