import {

    ConstitutionIntelligenceStateAggregationEngine

} from "./ConstitutionIntelligenceStateAggregationEngine";


import {

    ConstitutionIntelligenceAwarenessEvidenceGenerator

} from "./ConstitutionIntelligenceAwarenessEvidenceGenerator";


import {

    ConstitutionIntelligenceAwarenessBoundaryEngine

} from "./ConstitutionIntelligenceAwarenessBoundaryEngine";


import type {

    ConstitutionIntelligenceRegistrySnapshot

} from "../registry/ConstitutionIntelligenceRegistryCoordinatorContract";


import type {

    ConstitutionIntelligenceAwarenessCoordinatorResult

} from "./ConstitutionIntelligenceAwarenessCoordinatorContract";



export class ConstitutionIntelligenceAwarenessCoordinator {



    private readonly aggregationEngine:

        ConstitutionIntelligenceStateAggregationEngine;



    private readonly evidenceGenerator:

        ConstitutionIntelligenceAwarenessEvidenceGenerator;



    private readonly boundaryEngine:

        ConstitutionIntelligenceAwarenessBoundaryEngine;





    constructor(){


        this.aggregationEngine =

            new ConstitutionIntelligenceStateAggregationEngine();



        this.evidenceGenerator =

            new ConstitutionIntelligenceAwarenessEvidenceGenerator();



        this.boundaryEngine =

            new ConstitutionIntelligenceAwarenessBoundaryEngine();

    }





    process(

        snapshot:

            ConstitutionIntelligenceRegistrySnapshot

    ):

        ConstitutionIntelligenceAwarenessCoordinatorResult {



        const boundary =

            this.boundaryEngine.evaluate(

                "OBSERVE"

            );





        if(

            !boundary.allowed

        ){

            throw new Error(

                "Awareness observation blocked"

            );

        }





        const awareness =

            this.aggregationEngine.aggregate(

                snapshot

            );





        const evidence =

            this.evidenceGenerator.generate(

                awareness

            );





        return {


            awareness,


            evidence,


            generatedAt:

                Date.now()

        };

    }

}