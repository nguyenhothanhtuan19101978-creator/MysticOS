/**
 * MysticOS Runtime Healing Governance Observation v1.0
 *
 * Role:
 * - Expose healing governance state
 * - Provide read-only observation
 * - No execution authority
 * - No mutation authority
 */



import {

    runtimeHealingPatternMemory

}
from "./RuntimeHealingPatternMemory";



import {

    runtimeHealingGovernanceRuntimeAdapter

}
from "./RuntimeHealingGovernanceRuntimeAdapter";







export interface RuntimeHealingObservation {


    component:string;


    action:string;


    governance:string;


    execution:boolean;


    state:string;


    confidence:number;


    observedAt:number;


}







export class RuntimeHealingGovernanceObservation {






    observe(

        component:string,

        action:string

    ):

    RuntimeHealingObservation | null {



        const patterns =

            runtimeHealingPatternMemory.find(

                component

            );




        const pattern =

            patterns.find(

                item =>

                    item.action === action

            );





        if(!pattern){


            return null;


        }






        const decision =

            runtimeHealingGovernanceRuntimeAdapter.evaluate(

                {


                    actor:
                        "observation-agent",


                    component,

                    action,


                    confidence:
                        pattern.averageConfidence,


                    success:
                        pattern.successCount >

                        pattern.failureCount


                }

            );








        return {


            component,


            action,


            governance:
                decision.governance,


            execution:
                decision.execution,


            state:
                decision.state,


            confidence:
                pattern.averageConfidence,


            observedAt:
                Date.now()


        };


    }






}







export const runtimeHealingGovernanceObservation =

    new RuntimeHealingGovernanceObservation();