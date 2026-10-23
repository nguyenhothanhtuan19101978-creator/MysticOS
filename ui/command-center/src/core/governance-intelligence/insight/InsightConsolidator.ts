import {

    insightRegistry

}

from "./InsightRegistry";



import type {

    GovernanceInsightRecord

}

from "./GovernanceInsightRecord";





export interface ConsolidatedInsight {


    category:string;


    count:number;


    averageConfidence:number;


    sources:string[];


    timestamp:number;


}





export class InsightConsolidator {





    consolidate(

        category:string

    ):

    ConsolidatedInsight {



        const records:

            GovernanceInsightRecord[] =

            insightRegistry

                .findByCategory(

                    category

                );





        const confidence =

            records.length === 0

            ?

            0

            :

            records.reduce(

                (

                    total,

                    item

                ) =>

                    total + item.confidence,

                0

            )

            /

            records.length;





        return {


            category,


            count:

                records.length,



            averageConfidence:

                confidence,



            sources:

                records.map(

                    item =>

                        item.title

                ),



            timestamp:

                Date.now()


        };


    }





    consolidateAll():

    ConsolidatedInsight[] {



        const records:

            GovernanceInsightRecord[] =

            insightRegistry

                .getAll();





        const categories =

            [

                ...new Set(

                    records.map(

                        item =>

                            item.category

                    )

                )

            ];





        return categories.map(

            category =>

                this.consolidate(

                    category

                )

        );



    }



}





export const insightConsolidator =

    new InsightConsolidator();

