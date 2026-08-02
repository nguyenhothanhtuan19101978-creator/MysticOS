/**
 * MysticOS Runtime Healing Memory Governance Bridge v1.4
 *
 * Role:
 * - Convert healing result into MemoryRecord
 * - Pass through Memory Governance
 * - Store approved healing memory
 * - Record governance decision audit trace
 */


import type {

    MemoryRole

}
from "../ai/memory/governance/MemoryAccessPolicy";



import type {

    MemoryRecord

}
from "../ai/memory/MemoryRecord";



import {

    memoryGovernanceService

}
from "../ai/memory/governance/MemoryGovernanceService";



import {

    memoryAuditLog

}
from "../ai/memory/governance/MemoryAuditLog";



import {

    memoryIntelligenceBridge

}
from "../intelligence/memory/MemoryIntelligenceBridge";







export class RuntimeHealingMemoryGovernanceBridge {





    rememberHealing(

        actor:string,

        role:MemoryRole,

        healingData:any

    ){



        const memory:MemoryRecord = {



            id:

                crypto.randomUUID(),



            agentId:

                actor,



            category:

                "experience",



            source:

                "system",



            content:

                healingData,



            importance:

                0.8,



            confidence:

                healingData.confidence ?? 0,



            createdAt:

                Date.now(),



            updatedAt:

                Date.now()


        };









        const decision =

            memoryGovernanceService.evaluate({



                actor,



                role,



                action:

                    "WRITE",



                memory,



                purpose:

                    "runtime healing memory",



                confidence:

                    memory.confidence



            });









        /**
         * Governance Decision Audit Trace
         */

        memoryAuditLog.record({



            actor,



            action:

                "RUNTIME_HEALING_WRITE",



            allowed:

                decision.allowed,



            timestamp:

                Date.now(),



            detail:{



                source:

                    "RuntimeHealingMemoryGovernanceBridge",



                decision:

                    decision.decision,



                reason:

                    decision.reason,



                component:

                    healingData.component,



                healingAction:

                    healingData.action,



                confidence:

                    memory.confidence



            }


        });









        if(!decision.allowed){



            return {



                allowed:false,



                decision:

                    decision.decision,



                reason:

                    decision.reason



            };


        }









        const stored =

            memoryIntelligenceBridge.add(



                memory



            );









        return {



            allowed:true,



            decision:

                "ALLOW",



            reason:

                decision.reason,



            memory:

                stored



        };


    }









    analyze(){



        return memoryIntelligenceBridge.analyze();



    }



}









export const runtimeHealingMemoryGovernanceBridge =

    new RuntimeHealingMemoryGovernanceBridge();