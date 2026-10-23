import type {

    ConstitutionReflectionInsight

} from "../ConstitutionReflectionInsightContract";


import type {

    ConstitutionLearningPattern

} from "./ConstitutionLearningPatternContract";



export class ConstitutionLearningPatternExtractionEngine {



    extract(

        insight:

            ConstitutionReflectionInsight

    ):

        ConstitutionLearningPattern {



        let type:

            "POSITIVE"

            | "IMPROVEMENT"

            | "RISK";





        if(

            insight.status === "SUCCESS"

        ){

            type =

                "POSITIVE";

        }

        else if(

            insight.status === "PARTIAL"

        ){

            type =

                "IMPROVEMENT";

        }

        else {

            type =

                "RISK";

        }





        return {


            entityId:

                insight.entityId,


            planId:

                insight.planId,


            type,


            pattern:

                insight.summary,


            confidence:

                insight.confidence,


            createdAt:

                Date.now()

        };

    }

}