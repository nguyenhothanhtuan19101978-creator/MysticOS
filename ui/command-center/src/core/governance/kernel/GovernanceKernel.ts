/**
 * MysticOS Governance Kernel
 *
 * MCK-003.GOV.SEC.6.0
 *
 * Central authority enforcement layer
 */


import type { GovernanceAction } from "../founder/constitution/GovernanceRule";
import type {
    GovernanceRequest
}
from "./GovernanceRequest";


import type { GovernanceAction } from "../founder/constitution/GovernanceRule";
import type {
    GovernanceDecision
}
from "./GovernanceDecision";


import type { GovernanceAction } from "../founder/constitution/GovernanceRule";
import {
    GovernancePolicyEngine
}
from "../founder/constitution/GovernancePolicyEngine";






function isGovernanceAction(action: string): action is GovernanceAction {
    switch (action) {
        case "UPDATE_FOUNDER":
        case "CHANGE_PERMISSION":
        case "EMERGENCY_ACTION":
        case "GENESIS_RESTORE":
        case "SYSTEM_CONTROL":
            return true;
        default:
            return false;
    }
}

export class GovernanceKernel {



    private policyEngine:
        GovernancePolicyEngine;



    private history:
        GovernanceDecision[] = [];







    constructor(

        policyEngine:
        GovernancePolicyEngine

    ){


        this.policyEngine =
            policyEngine;


    }








    evaluate(

        request:GovernanceRequest

    ):GovernanceDecision {



        const approved = isGovernanceAction(request.action) && this.policyEngine.validate(request.action);





        const decision:
        GovernanceDecision = {


            approved,


            action:
                request.action,


            reason:

                approved

                ?

                "Governance Rule Accepted"

                :

                "Governance Rule Rejected",


            timestamp:
                Date.now()


        };





        this.history.push(
            decision
        );





        return decision;


    }








    getHistory(){

        return [

            ...this.history

        ];

    }


}