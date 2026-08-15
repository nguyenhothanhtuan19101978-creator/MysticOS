import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import {
    MysticOSArchitectPlanValidationEngine
} from "./MysticOSArchitectPlanValidationEngine";

export type MysticOSArchitectPreflightDecision =
    | "ALLOW"
    | "REVIEW"
    | "BLOCK";

export interface MysticOSArchitectGovernancePreflightResult {

    planId:string;

    decision:
        MysticOSArchitectPreflightDecision;

    validation:
        ReturnType<
            MysticOSArchitectPlanValidationEngine["validate"]
        >;

    reason:string;

}

export class MysticOSArchitectGovernancePreflight {

    private readonly validator:
        MysticOSArchitectPlanValidationEngine;

    constructor(){

        this.validator =
            new MysticOSArchitectPlanValidationEngine();

    }

    evaluate(
        plan:
            MysticOSArchitectPlan
    ):MysticOSArchitectGovernancePreflightResult {

        const validation =
            this.validator.validate(
                plan
            );

        if (
            !validation.valid
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "BLOCK",

                validation,

                reason:
                    "Plan failed mandatory architecture validation."

            };

        }

        if (
            plan.riskLevel ===
            "HIGH"
        ){

            return {

                planId:
                    plan.planId,

                decision:
                    "REVIEW",

                validation,

                reason:
                    "High-risk plan requires governance review."

            };

        }

        return {

            planId:
                plan.planId,

            decision:
                "ALLOW",

            validation,

            reason:
                "Plan passed preflight validation."

        };

    }

}
