/**
 * MysticOS Runtime Healing Manager Governance Bridge v1.0
 *
 * Role:
 * - Connect RuntimeHealingManager with Governance pipeline
 * - Observe healing intent
 * - Return controlled decision
 * - No execution
 */



import {

    runtimeHealingGovernanceRuntimeAdapter

}
from "./RuntimeHealingGovernanceRuntimeAdapter";





export interface HealingManagerGovernanceRequest {


    actor:string;


    component:string;


    action:string;


    confidence:number;


    success:boolean;


}







export class RuntimeHealingManagerGovernanceBridge {






    evaluate(

        request:

            HealingManagerGovernanceRequest

    ){



        return (

            runtimeHealingGovernanceRuntimeAdapter.evaluate(

                request

            )

        );


    }





}






export const runtimeHealingManagerGovernanceBridge =

    new RuntimeHealingManagerGovernanceBridge();