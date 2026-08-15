import type {
    MysticOSArchitectPromotionResult
} from "./MysticOSArchitectPromotionContract";

export interface MysticOSArchitectPromotionGovernanceDecision {

    experimentId:string;

    allowed:boolean;

    reason:string;

}

export class MysticOSArchitectPromotionGovernanceGate {

    evaluate(
        result:
            MysticOSArchitectPromotionResult
    ):MysticOSArchitectPromotionGovernanceDecision {

        if (
            result.decision !==
            "PROMOTE"
        ){

            return {

                experimentId:
                    result.experimentId,

                allowed:false,

                reason:
                    "Only PROMOTE candidates may enter strategy governance."

            };

        }

        if (
            result.confidence < 85
        ){

            return {

                experimentId:
                    result.experimentId,

                allowed:false,

                reason:
                    "Promotion confidence is below governance threshold."

            };

        }

        return {

            experimentId:
                result.experimentId,

            allowed:true,

            reason:
                "Strategy promotion evidence satisfies governance threshold."

        };

    }

}
