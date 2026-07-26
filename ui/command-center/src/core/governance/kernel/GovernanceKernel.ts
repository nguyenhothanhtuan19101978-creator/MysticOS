/**
 * MysticOS Governance Kernel
 *
 * MCK-003.GOV.SEC.6.0
 *
 * Central authority enforcement layer
 */


import type {
    GovernanceRequest
}
from "./GovernanceRequest";


import type {
    GovernanceDecision
}
from "./GovernanceDecision";


import {
    GovernancePolicyEngine
}
from "../founder/constitution/GovernancePolicyEngine";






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



        const approved =

            this.policyEngine.validate(

                request.action as any

            );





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