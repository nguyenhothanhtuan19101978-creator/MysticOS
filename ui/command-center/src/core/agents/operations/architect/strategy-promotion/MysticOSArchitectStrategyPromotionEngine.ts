import {
    MysticOSArchitectStrategyPromotionEvaluator
} from "./MysticOSArchitectStrategyPromotionEvaluator";

import {
    MysticOSArchitectPromotionGovernanceGate
} from "./MysticOSArchitectPromotionGovernanceGate";

import type {
    MysticOSArchitectPromotionEvidence,
    MysticOSArchitectPromotionResult
} from "./MysticOSArchitectPromotionContract";

export class MysticOSArchitectStrategyPromotionEngine {

    private readonly evaluator:
        MysticOSArchitectStrategyPromotionEvaluator;

    private readonly governance:
        MysticOSArchitectPromotionGovernanceGate;

    constructor(){

        this.evaluator =
            new MysticOSArchitectStrategyPromotionEvaluator();

        this.governance =
            new MysticOSArchitectPromotionGovernanceGate();

    }

    evaluate(
        evidence:
            MysticOSArchitectPromotionEvidence
    ):MysticOSArchitectPromotionResult {

        const result =
            this.evaluator.evaluate(
                evidence
            );

        if (
            result.decision !==
            "PROMOTE"
        ){

            return result;

        }

        const governance =
            this.governance.evaluate(
                result
            );

        if (
            !governance.allowed
        ){

            return {

                ...result,

                decision:
                    "CANDIDATE",

                reason:
                    governance.reason

            };

        }

        return result;

    }

}
