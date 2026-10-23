import {

    ConstitutionPlanGenerationIntelligenceEngine

} from "../plan/ConstitutionPlanGenerationIntelligenceEngine";


import {

    ConstitutionPlanValidationIntelligenceEngine

} from "../validation/ConstitutionPlanValidationIntelligenceEngine";


import {

    ConstitutionPlanningGovernanceEvidenceBridge

} from "../governance/ConstitutionPlanningGovernanceEvidenceBridge";


import type {

    ConstitutionPlanningContext

} from "../ConstitutionPlanningContextContract";


import type {

    ConstitutionPlanningCoordinatorRequest,

    ConstitutionPlanningCoordinatorResult

} from "./ConstitutionPlanningCoordinatorContract";



export class ConstitutionPlanningIntelligenceCoordinator {



    private readonly generationEngine:

        ConstitutionPlanGenerationIntelligenceEngine;



    private readonly validationEngine:

        ConstitutionPlanValidationIntelligenceEngine;



    private readonly governanceBridge:

        ConstitutionPlanningGovernanceEvidenceBridge;





    constructor(){


        this.generationEngine =

            new ConstitutionPlanGenerationIntelligenceEngine();



        this.validationEngine =

            new ConstitutionPlanValidationIntelligenceEngine();



        this.governanceBridge =

            new ConstitutionPlanningGovernanceEvidenceBridge();

    }





    execute(

        request:

            ConstitutionPlanningCoordinatorRequest

    ):

        ConstitutionPlanningCoordinatorResult {



        const context:

            ConstitutionPlanningContext = {


                entityId:

                    request.entityId,


                decisionInsight:

                    request.decisionInsight,


                objective:

                    request.objective,


                constraints:

                    request.constraints,


                confidence:

                    request.confidence,


                createdAt:

                    Date.now()

            };





        const plan =

            this.generationEngine.generate(

                context

            );





        const validation =

            this.validationEngine.validate(

                plan

            );





        const evidence =

            this.governanceBridge.adapt(

                validation

            );





        return {


            entityId:

                plan.entityId,


            planId:

                plan.planId,


            validationStatus:

                evidence.validationStatus,


            governanceEvidenceCreated:

                true,


            confidence:

                evidence.confidence,


            generatedAt:

                Date.now()

        };

    }

}