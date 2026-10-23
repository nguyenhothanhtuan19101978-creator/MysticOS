import {

    ConstitutionEvidenceBasedReasoningEngine

} from "../evidence/ConstitutionEvidenceBasedReasoningEngine";


import {

    ConstitutionGovernanceReasoningBoundaryEngine

} from "../boundary/ConstitutionGovernanceReasoningBoundaryEngine";


import {

    ConstitutionReasoningGovernanceEvidenceBridge

} from "../governance/ConstitutionReasoningGovernanceEvidenceBridge";


import type {

    ConstitutionReasoningCoordinatorRequest,

    ConstitutionReasoningCoordinatorResult

} from "./ConstitutionReasoningCoordinatorContract";



export class ConstitutionReasoningIntelligenceCoordinator {



    private readonly reasoningEngine:

        ConstitutionEvidenceBasedReasoningEngine;



    private readonly boundaryEngine:

        ConstitutionGovernanceReasoningBoundaryEngine;



    private readonly evidenceBridge:

        ConstitutionReasoningGovernanceEvidenceBridge;





    constructor(){


        this.reasoningEngine =

            new ConstitutionEvidenceBasedReasoningEngine();



        this.boundaryEngine =

            new ConstitutionGovernanceReasoningBoundaryEngine();



        this.evidenceBridge =

            new ConstitutionReasoningGovernanceEvidenceBridge();

    }





    execute(

        request:

            ConstitutionReasoningCoordinatorRequest

    ):

        ConstitutionReasoningCoordinatorResult {



        const reasoning =

            this.reasoningEngine.analyze({

                entityId:

                    request.entityId,


                semanticMeaning:

                    request.semanticMeaning,


                evidenceConfidence:

                    request.evidenceConfidence,


                observations:

                    request.observations,


                createdAt:

                    Date.now()

            });





        const boundary =

            this.boundaryEngine.validate(

                reasoning

            );





        const evidence =

            this.evidenceBridge.adapt(

                boundary

            );





        return {


            entityId:

                evidence.entityId,


            insight:

                reasoning.insight,


            governanceEvidenceCreated:

                true,


            boundaryStatus:

                evidence.boundaryStatus,


            confidence:

                evidence.confidence,


            generatedAt:

                Date.now()

        };

    }

}