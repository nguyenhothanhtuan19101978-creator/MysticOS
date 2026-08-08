import {

    ConstitutionReflectionIntelligenceEngine

} from "../ConstitutionReflectionIntelligenceEngine";


import {

    ConstitutionLearningPatternExtractionEngine

} from "../learning/ConstitutionLearningPatternExtractionEngine";


import {

    ConstitutionLearningGovernanceEvidenceBridge

} from "../governance/ConstitutionLearningGovernanceEvidenceBridge";


import type {

    ConstitutionReflectionCoordinatorRequest,

    ConstitutionReflectionCoordinatorResult

} from "./ConstitutionReflectionCoordinatorContract";



export class ConstitutionReflectionCoordinator {



    private readonly reflectionEngine:

        ConstitutionReflectionIntelligenceEngine;



    private readonly learningEngine:

        ConstitutionLearningPatternExtractionEngine;



    private readonly evidenceBridge:

        ConstitutionLearningGovernanceEvidenceBridge;





    constructor(){


        this.reflectionEngine =

            new ConstitutionReflectionIntelligenceEngine();



        this.learningEngine =

            new ConstitutionLearningPatternExtractionEngine();



        this.evidenceBridge =

            new ConstitutionLearningGovernanceEvidenceBridge();

    }





    execute(

        request:

            ConstitutionReflectionCoordinatorRequest

    ):

        ConstitutionReflectionCoordinatorResult {



        const observation = {


            entityId:

                request.entityId,


            planId:

                request.planId,


            expectedOutcome:

                request.expectedOutcome,


            observedOutcome:

                request.observedOutcome,


            evidence:

                request.evidence,


            confidence:

                request.confidence,


            createdAt:

                Date.now()

        };





        const reflection =

            this.reflectionEngine.analyze(

                observation

            );





        const pattern =

            this.learningEngine.extract(

                reflection

            );





        const evidence =

            this.evidenceBridge.adapt(

                pattern

            );





        return {


            constitutionId:

                request.constitutionId,


            entityId:

                evidence.entityId,


            planId:

                evidence.planId,


            reflectionStatus:

                reflection.status,


            learningPatternType:

                evidence.patternType,


            governanceEvidenceCreated:

                true,


            confidence:

                evidence.confidence,


            generatedAt:

                Date.now()

        };

    }

}