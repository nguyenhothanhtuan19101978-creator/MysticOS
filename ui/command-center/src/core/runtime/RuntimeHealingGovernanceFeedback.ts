/**
 * MysticOS Runtime Healing Governance Feedback v1.0
 *
 * Role:
 * - Analyze governance decisions from runtime healing
 * - Convert audit evidence into intelligence insight
 * - Do not modify governance policy
 * - Do not execute healing
 */


import {

    memoryAuditLog

}
from "../ai/memory/governance/MemoryAuditLog";





export interface RuntimeHealingGovernanceInsight {


    totalDecisions:number;


    allowed:number;


    denied:number;


    review:number;


    successRate:number;


}





export class RuntimeHealingGovernanceFeedback {





    analyze():

    RuntimeHealingGovernanceInsight {



        const entries =

            memoryAuditLog.list();





        const runtimeEntries =

            entries.filter(


                entry =>

                    entry.action ===

                    "RUNTIME_HEALING_WRITE"


            );







        const allowed =

            runtimeEntries.filter(


                entry =>

                    entry.allowed === true


            ).length;







        const denied =

            runtimeEntries.filter(


                entry =>

                    entry.allowed === false


            ).length;







        const review =

            runtimeEntries.filter(


                entry =>

                    entry.detail &&

                    typeof entry.detail === "object" &&

                    "decision" in entry.detail &&

                    entry.detail.decision === "REVIEW"


            ).length;








        const successRate =

            runtimeEntries.length === 0

            ?

            0

            :

            allowed /

            runtimeEntries.length;







        return {


            totalDecisions:

                runtimeEntries.length,



            allowed,



            denied,



            review,



            successRate


        };


    }



}







export const runtimeHealingGovernanceFeedback =

    new RuntimeHealingGovernanceFeedback();