/**
 * MysticOS Governance Rule Engine v1.1
 *
 * Role:
 * - Evaluate runtime actions against governance rules
 * - Convert intelligence proposals into authority decisions
 * - Enforce Constitution boundary
 *
 * Principle:
 * Intelligence proposes.
 * Governance decides.
 */



import type {
    GovernanceContext
} from "./GovernanceContext";


import type {
    GovernanceDecision
} from "./GovernanceDecision";


import {
    GovernanceRuleRegistry
} from "./GovernanceRuleRegistry";







export class GovernanceRuleEngine {





    private readonly registry:
        GovernanceRuleRegistry;





    constructor(

        registry:
            GovernanceRuleRegistry

    ){

        this.registry =
            registry;

    }








    /**
     * Evaluate governance request
     */
    evaluate(

        context:
            GovernanceContext

    ):
        GovernanceDecision {



        const rules =

            this.registry.list();







        for(

            const rule
            of rules

        ){



            const decision =

                rule.evaluate(

                    context

                );








            if(

                decision.decision !==
                "ALLOW"

            ){


                return {


                    ...decision,


                    timestamp:
                        Date.now()


                };


            }



        }








        return {


            decision:

                "ALLOW",



            reason:

                "No blocking governance rule matched.",



            ruleId:

                "DEFAULT_ALLOW",



            timestamp:

                Date.now()


        };


    }



}