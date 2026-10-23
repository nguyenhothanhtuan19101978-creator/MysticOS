import {

    ConstitutionGovernanceEvidenceAdapter

} from "../ConstitutionGovernanceEvidenceAdapter";



export class ConstitutionGovernanceEvidenceAdapterTest {



    run(){


        const adapter =

            new ConstitutionGovernanceEvidenceAdapter();





        const evidence =

            adapter.adapt({

                constitutionId:

                    "CONSTITUTION-V1",


                totalEvidence:

                    4,


                averageConfidence:

                    0.9,


                health:

                    "HEALTHY",


                evidence:

                    [],


                generatedAt:

                    Date.now()

            });





        return {


            success:

                evidence.confidence === 0.9,


            source:

                evidence.source

        };

    }

}