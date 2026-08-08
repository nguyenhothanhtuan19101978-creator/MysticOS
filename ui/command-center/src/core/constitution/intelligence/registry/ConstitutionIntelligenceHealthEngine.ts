import {

    ConstitutionIntelligenceHealthRegistry

} from "./ConstitutionIntelligenceHealthRegistry";


import type {

    ConstitutionIntelligenceHealthRecord

} from "./ConstitutionIntelligenceHealthContract";



export class ConstitutionIntelligenceHealthEngine {



    private readonly registry:

        ConstitutionIntelligenceHealthRegistry;





    constructor(

        registry:

            ConstitutionIntelligenceHealthRegistry

    ){

        this.registry = registry;

    }





    evaluate(

        moduleId:

            string,


        confidence:

            number,


        evidenceCoverage:

            number

    ):

        ConstitutionIntelligenceHealthRecord {



        const maturityIndex =

            Number(

                (

                    confidence *

                    evidenceCoverage

                )

                .toFixed(2)

            );





        const healthStatus =


            maturityIndex >= 0.75

                ? "HEALTHY"


                : maturityIndex >= 0.4

                    ? "WARNING"

                    : "CRITICAL";





        const record:

            ConstitutionIntelligenceHealthRecord = {


            moduleId,


            healthStatus,


            confidence,


            evidenceCoverage,


            maturityIndex,


            observedAt:

                Date.now()

        };





        this.registry.record(

            record

        );





        return record;

    }

}