/**
 * MysticOS Memory Intelligence Policy v1.0
 *
 * Role:
 * - Define intelligence access rules for memory
 * - Prevent uncontrolled memory usage
 * - Prepare governance controlled memory intelligence
 */


import type {

    MemoryRecord

} from "../MemoryRecord";




export type MemoryAccessDecision =

    | "ALLOW"
    | "DENY"
    | "REVIEW";





export interface MemoryAccessContext {


    source:string;


    purpose:string;


    confidence:number;


}





export interface MemoryAccessResult {


    decision:MemoryAccessDecision;


    reason:string;


}







export class MemoryIntelligencePolicy {





    evaluate(

        memory: MemoryRecord,

        context: MemoryAccessContext

    ):

    MemoryAccessResult {




        if(
            context.confidence < 0.5
        ){

            return {

                decision:
                    "REVIEW",

                reason:
                    "Low confidence intelligence request requires review."

            };

        }





        if(

            memory.source === "founder_awareness"

        ){

            return {


                decision:
                    "REVIEW",


                reason:
                    "Founder awareness memory requires governance review."

            };

        }





        return {


            decision:
                "ALLOW",


            reason:
                "Memory access conforms to intelligence policy."

        };


    }



}





export const memoryIntelligencePolicy =

    new MemoryIntelligencePolicy();