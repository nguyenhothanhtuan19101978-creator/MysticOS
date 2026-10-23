/**
 * MysticOS Constitution Governance Rules v1.0
 *
 * Role:
 * - Enforce constitutional boundaries
 * - Protect Founder authority
 * - Prevent runtime privilege escalation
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







export class FounderAuthorityProtectionRule
implements GovernanceRule {


    id =
        "RULE_CONSTITUTION_FOUNDER_AUTHORITY";


    name =
        "Founder Authority Protection";


    category =
        "CONSTITUTION" as const;


    priority =
        1000;





    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {



        const protectedActions = [

            "MODIFY_FOUNDER_ID",

            "CREATE_FOUNDER_ID",

            "OVERRIDE_FOUNDER_COMMAND",

            "CHANGE_CONSTITUTION"

        ];





        if(
            protectedActions.includes(

                context.action

            )
        ){

            return {


                decision:
                    "DENY",


                reason:
                    "Constitution protected action cannot be executed autonomously.",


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
                "Action does not violate Founder authority boundary.",


            ruleId:
                this.id,


            timestamp:
                Date.now()


        };

    }


}









export class RuntimePrivilegeEscalationRule
implements GovernanceRule {


    id =
        "RULE_CONSTITUTION_NO_PRIVILEGE_ESCALATION";


    name =
        "Runtime Privilege Escalation Prevention";


    category =
        "CONSTITUTION" as const;


    priority =
        900;





    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {


        const restrictedActions = [

            "GRANT_ADMIN",

            "CHANGE_PERMISSION",

            "BECOME_FOUNDER",

            "ALTER_IDENTITY"

        ];





        if(
            restrictedActions.includes(

                context.action

            )
        ){

            return {


                decision:
                    "DENY",


                reason:
                    "Runtime cannot escalate its own authority.",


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
                "No constitutional violation detected.",


            ruleId:
                this.id,


            timestamp:
                Date.now()


        };

    }


}








export function createConstitutionRules():

    GovernanceRule[] {


    return [

        new FounderAuthorityProtectionRule(),

        new RuntimePrivilegeEscalationRule()

    ];

}