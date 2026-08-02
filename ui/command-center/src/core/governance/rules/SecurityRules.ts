/**
 * MysticOS Security Governance Rules v1.0
 *
 * Role:
 * - Protect runtime authority boundary
 * - Prevent unauthorized autonomous actions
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









export class UnauthorizedCommandRule
implements GovernanceRule {


    id =
        "RULE_SECURITY_UNAUTHORIZED_COMMAND";


    name =
        "Unauthorized Runtime Command Protection";


    category =
        "SECURITY" as const;


    priority =
        200;





    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {


        if(
            context.source ===
            "UNKNOWN"
        ){

            return {


                decision:
                    "DENY",


                reason:
                    "Unknown source cannot execute runtime action.",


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
                "Command source verified.",


            ruleId:
                this.id,


            timestamp:
                Date.now()


        };

    }


}








export class SensitiveActionReviewRule
implements GovernanceRule {


    id =
        "RULE_SECURITY_SENSITIVE_ACTION";


    name =
        "Sensitive Runtime Action Review";


    category =
        "SECURITY" as const;


    priority =
        150;





    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {


        const sensitiveActions = [

            "DELETE_MEMORY",

            "RESET_IDENTITY",

            "MODIFY_PERMISSION",

            "CHANGE_AUTHORITY"

        ];





        if(
            sensitiveActions.includes(

                context.action

            )
        ){

            return {


                decision:
                    "REVIEW_REQUIRED",


                reason:
                    "Sensitive action requires elevated governance review.",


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
                "Action is within normal security boundary.",


            ruleId:
                this.id,


            timestamp:
                Date.now()


        };

    }


}








export function createSecurityRules():

    GovernanceRule[] {


    return [

        new UnauthorizedCommandRule(),

        new SensitiveActionReviewRule()

    ];

}