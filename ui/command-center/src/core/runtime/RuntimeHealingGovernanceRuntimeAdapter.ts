/**
 * MysticOS Runtime Healing Governance Runtime Adapter v1.0
 *
 * Role:
 * - Connect RuntimeHealingManager with governance controlled autonomy
 * - Preserve execution boundary
 * - Return decision only
 */



import {

    runtimeHealingAutonomousIntegration

}
from "./RuntimeHealingAutonomousIntegration";





export interface RuntimeHealingRuntimeRequest {


    actor:string;


    component:string;


    action:string;


    confidence:number;


    success:boolean;


}






export class RuntimeHealingGovernanceRuntimeAdapter {





    evaluate(

        request:
            RuntimeHealingRuntimeRequest

    ){


        return (

            runtimeHealingAutonomousIntegration.handle(

                {

                    actor:
                        request.actor,


                    component:
                        request.component,


                    action:
                        request.action,


                    confidence:
                        request.confidence,


                    success:
                        request.success

                }

            )

        );


    }





}






export const runtimeHealingGovernanceRuntimeAdapter =

    new RuntimeHealingGovernanceRuntimeAdapter();