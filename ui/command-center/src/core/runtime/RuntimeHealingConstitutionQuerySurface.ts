/**
 * MysticOS Runtime Healing Constitution Query Surface v1.0
 *
 * Role:
 * - Provide read-only constitution intelligence queries
 * - Bridge MIF command layer
 * - No mutation authority
 */



import {

    runtimeHealingConstitutionInsightRegistry

}
from "./RuntimeHealingConstitutionInsightRegistry";







export interface ConstitutionQueryResult {


    query:string;


    totalInsights:number;


    latestInsight?:{

        stability:string;

        confidence:number;

        summary:string;

        createdAt:number;

    };


    generatedAt:number;


}








export class RuntimeHealingConstitutionQuerySurface {







    status():

    ConstitutionQueryResult {


        const history =

            runtimeHealingConstitutionInsightRegistry

                .history();







        const latest =

            history.length > 0

                ?

            history[history.length - 1]

                :

            undefined;







        return {


            query:

                "CONSTITUTION_STATUS",



            totalInsights:

                history.length,



            latestInsight:

                latest
                    ?
                {

                    stability:

                        latest.stability,


                    confidence:

                        latest.confidence,


                    summary:

                        latest.summary,


                    createdAt:

                        latest.createdAt


                }
                    :
                undefined,



            generatedAt:

                Date.now()


        };



    }







    history():

    ConstitutionQueryResult {


        const insights =

            runtimeHealingConstitutionInsightRegistry

                .history();







        return {


            query:

                "CONSTITUTION_HISTORY",



            totalInsights:

                insights.length,



            generatedAt:

                Date.now()


        };

    }



}







export const runtimeHealingConstitutionQuerySurface =

    new RuntimeHealingConstitutionQuerySurface();