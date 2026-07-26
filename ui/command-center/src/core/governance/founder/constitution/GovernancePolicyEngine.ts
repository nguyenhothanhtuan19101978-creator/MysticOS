/**
 * Governance Policy Engine
 *
 * MCK-003.GOV.SEC.5.6
 */


import {
    FounderConstitution
}
from "./FounderConstitution";



import type {
    GovernanceAction
}
from "./GovernanceRule";







export class GovernancePolicyEngine {



    private constitution:
        FounderConstitution;







    constructor(

        constitution:
        FounderConstitution

    ){


        this.constitution =
            constitution;


    }








    validate(

        action:
        GovernanceAction

    ):boolean {



        const rule =

            this.constitution.getRule(
                action
            );



        return Boolean(
            rule
        );


    }







}