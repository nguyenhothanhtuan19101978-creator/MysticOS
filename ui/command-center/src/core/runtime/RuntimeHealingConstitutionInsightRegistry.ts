/**
 * MysticOS Runtime Healing Constitution Insight Registry v1.0
 *
 * Role:
 * - Store constitution intelligence insights
 * - Preserve reasoning history
 * - No authority
 */



import {

    runtimeHealingConstitutionReasoningBridge

}
from "./RuntimeHealingConstitutionReasoningBridge";







export interface ConstitutionInsightRecord {


    id:string;


    stability:string;


    confidence:number;


    summary:string;


    createdAt:number;


}








export class RuntimeHealingConstitutionInsightRegistry {






    private insights:

        ConstitutionInsightRecord[] = [];







    generate():

    ConstitutionInsightRecord {





        const insight =

            runtimeHealingConstitutionReasoningBridge

                .reason();







        const record:

            ConstitutionInsightRecord = {



                id:

                    crypto.randomUUID(),



                stability:

                    insight.stability,



                confidence:

                    insight.confidence,



                summary:

                    insight.summary,



                createdAt:

                    Date.now()



            };







        this.insights.push(record);







        return record;



    }







    history():

    ConstitutionInsightRecord[] {


        return [

            ...this.insights

        ];

    }





}







export const runtimeHealingConstitutionInsightRegistry =

    new RuntimeHealingConstitutionInsightRegistry();