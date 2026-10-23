/**
 * MysticOS Memory Governance Service v1.0
 *
 * Role:
 * - Unified decision point for memory access
 * - Combine authority, role permission and intelligence policy
 * - Prevent direct uncontrolled memory usage
 */


import type {
    MemoryRecord
}
from "../MemoryRecord";


import type {
    MemoryRole,
    MemoryAction
}
from "./MemoryAccessPolicy";


import {
    MemoryAuthorityGuard
}
from "./MemoryAuthorityGuard";


import {
    memoryAuthorityBridge
}
from "./MemoryAuthorityBridge";


import {
    memoryIntelligencePolicy
}
from "./MemoryIntelligencePolicy";



export interface MemoryGovernanceRequest {


    actor:string;


    role:MemoryRole;


    action:MemoryAction;


    memory:MemoryRecord;


    purpose:string;


    confidence:number;

}



export interface MemoryGovernanceDecision {


    allowed:boolean;


    decision:
        | "ALLOW"
        | "DENY"
        | "REVIEW";


    reason:string;

}



export class MemoryGovernanceService {



    evaluate(

        request:
            MemoryGovernanceRequest

    ):
        MemoryGovernanceDecision {



        const authorityAllowed =

            memoryAuthorityBridge.canAccess(

                request.actor

            );



        if(!authorityAllowed){

            return {

                allowed:false,

                decision:"DENY",

                reason:
                    "System authority denied memory access."

            };

        }





        const roleAllowed =

            MemoryAuthorityGuard.authorize(

                request.actor,

                request.role,

                request.action

            );



        if(!roleAllowed){

            return {

                allowed:false,

                decision:"DENY",

                reason:
                    "Memory role permission denied."

            };

        }





        const intelligenceDecision =

            memoryIntelligencePolicy.evaluate(

                request.memory,

                {

                    source:
                        request.actor,


                    purpose:
                        request.purpose,


                    confidence:
                        request.confidence

                }

            );





        if(
            intelligenceDecision.decision !== "ALLOW"
        ){

            return {

                allowed:false,

                decision:
                    intelligenceDecision.decision,

                reason:
                    intelligenceDecision.reason

            };

        }





        return {

            allowed:true,

            decision:"ALLOW",

            reason:
                "Memory governance checks passed."

        };

    }


}



export const memoryGovernanceService =

    new MemoryGovernanceService();