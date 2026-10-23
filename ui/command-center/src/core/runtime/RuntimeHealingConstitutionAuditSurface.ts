/**
 * MysticOS Runtime Healing Constitution Audit Surface v1.0
 *
 * Role:
 * - Provide constitution intelligence audit
 * - Read-only observation layer
 * - No authority
 */



import {

    runtimeHealingConstitutionInsightRegistry

}
from "./RuntimeHealingConstitutionInsightRegistry";







export interface ConstitutionAuditReport {


    totalInsights:number;


    stableInsights:number;


    attentionInsights:number;


    health:string;


    generatedAt:number;


}








export class RuntimeHealingConstitutionAuditSurface {







    audit():

    ConstitutionAuditReport {




        const insights =

            runtimeHealingConstitutionInsightRegistry

                .history();







        let stable = 0;


        let attention = 0;







        for(

            const insight of insights

        ){


            if(

                insight.stability === "STABLE"

            ){

                stable++;

            }

            else {


                attention++;

            }

        }







        let health =

            "UNKNOWN";







        if(

            insights.length > 0 &&

            attention === 0

        ){

            health =

                "HEALTHY";

        }

        else if(

            attention > 0

        ){

            health =

                "ATTENTION_REQUIRED";

        }







        return {


            totalInsights:

                insights.length,


            stableInsights:

                stable,


            attentionInsights:

                attention,


            health,


            generatedAt:

                Date.now()


        };



    }




}







export const runtimeHealingConstitutionAuditSurface =

    new RuntimeHealingConstitutionAuditSurface();