/**
 * MysticOS Safety Governance Rules v1.0
 *
 * Role:
 * - Define runtime safety boundaries
 * - Protect autonomous healing actions
 */

import type {
    GovernanceRule
} from "../GovernanceRule";


import type {
    GovernanceContext
} from "../GovernanceContext";


import type {
    GovernanceDecision
} from "../GovernanceDecision";






export class HighRiskHealingRule
implements GovernanceRule {


    id =
        "RULE_SAFETY_HIGH_RISK_HEALING";


    name =
        "High Risk Healing Protection";


    category =
        "SAFETY" as const;


    priority =
        100;





    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {


        if(
            context.severity ===
            "CRITICAL"
        ){

            return {


                decision:
                    "REVIEW_REQUIRED",


                reason:
                    "Critical runtime healing requires governance review.",


                ruleId:
                    this.id,


                timestamp:
                    Date.now()


            };

        }





        return {


            decision:
                "ALLOW",


            reason:
                "Safety risk level accepted.",


            ruleId:
                this.id,


            timestamp:
                Date.now()


        };

    }


}







export class UnsafeRecoveryRule
implements GovernanceRule {


    id =
        "RULE_SAFETY_UNSAFE_RECOVERY";


    name =
        "Unsafe Recovery Protection";


    category =
        "SAFETY" as const;


    priority =
        90;





    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {


        if(
            context.recoverable === false
        ){

            return {


                decision:
                    "DENY",


                reason:
                    "Non recoverable action cannot execute automatically.",


                ruleId:
                    this.id,


                timestamp:
                    Date.now()


            };

        }





        return {


            decision:
                "ALLOW",


            reason:
                "Recovery capability verified.",


            ruleId:
                this.id,


            timestamp:
                Date.now()


        };

    }


}






export function createSafetyRules():

    GovernanceRule[] {


    return [

        new HighRiskHealingRule(),

        new UnsafeRecoveryRule()

    ];

}