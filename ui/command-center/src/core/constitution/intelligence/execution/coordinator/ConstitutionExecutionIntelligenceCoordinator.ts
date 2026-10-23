import {

    ConstitutionExecutionReadinessIntelligenceEngine

} from "../readiness/ConstitutionExecutionReadinessIntelligenceEngine";


import {

    ConstitutionExecutionGovernanceBoundaryEngine

} from "../boundary/ConstitutionExecutionGovernanceBoundaryEngine";


import {

    ConstitutionExecutionGovernanceEvidenceBridge

} from "../governance/ConstitutionExecutionGovernanceEvidenceBridge";


import type {

    ConstitutionExecutionContext

} from "../ConstitutionExecutionContextContract";


import type {

    ConstitutionExecutionCoordinatorRequest,

    ConstitutionExecutionCoordinatorResult

} from "./ConstitutionExecutionCoordinatorContract";



export class ConstitutionExecutionIntelligenceCoordinator {



    private readonly readinessEngine:

        ConstitutionExecutionReadinessIntelligenceEngine;



    private readonly boundaryEngine:

        ConstitutionExecutionGovernanceBoundaryEngine;



    private readonly evidenceBridge:

        ConstitutionExecutionGovernanceEvidenceBridge;





    constructor(){


        this.readinessEngine =

            new ConstitutionExecutionReadinessIntelligenceEngine();



        this.boundaryEngine =

            new ConstitutionExecutionGovernanceBoundaryEngine();



        this.evidenceBridge =

            new ConstitutionExecutionGovernanceEvidenceBridge();

    }





    execute(

        request:

            ConstitutionExecutionCoordinatorRequest

    ):

        ConstitutionExecutionCoordinatorResult {



        const context:

            ConstitutionExecutionContext = {


                entityId:

                    request.entityId,


                planId:

                    request.planId,


                objective:

                    request.objective,


                requirements:

                    request.requirements,


                confidence:

                    request.confidence,


                createdAt:

                    Date.now()

            };





        const readiness =

            this.readinessEngine.analyze(

                context

            );





        const boundary =

            this.boundaryEngine.evaluate(

                readiness

            );





        const evidence =

            this.evidenceBridge.adapt(

                boundary

            );





        return {


            entityId:

                evidence.entityId,


            planId:

                evidence.planId,


            readinessStatus:

                readiness.status,


            boundaryState:

                evidence.boundaryState,


            governanceEvidenceCreated:

                true,


            confidence:

                evidence.confidence,


            generatedAt:

                Date.now()

        };

    }

}