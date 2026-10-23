import {

    ConstitutionEvolutionProposalContextEngine

} from "../ConstitutionEvolutionProposalContextEngine";


import {

    ConstitutionImpactAnalysisEngine

} from "../ConstitutionImpactAnalysisEngine";


import {

    ConstitutionEvolutionRiskAssessmentEngine

} from "../ConstitutionEvolutionRiskAssessmentEngine";


import {

    ConstitutionEvolutionGovernanceEvidenceBridge

} from "../ConstitutionEvolutionGovernanceEvidenceBridge";


import type {

    ConstitutionEvolutionCoordinatorRequest,

    ConstitutionEvolutionCoordinatorResult

} from "./ConstitutionEvolutionCoordinatorContract";

import type {

    ConstitutionLearningGovernanceEvidence

} from "../../reflection/governance/ConstitutionLearningGovernanceEvidenceContract";

export class ConstitutionEvolutionCoordinator {



    private readonly proposalEngine:

        ConstitutionEvolutionProposalContextEngine;



    private readonly impactEngine:

        ConstitutionImpactAnalysisEngine;



    private readonly riskEngine:

        ConstitutionEvolutionRiskAssessmentEngine;



    private readonly evidenceBridge:

        ConstitutionEvolutionGovernanceEvidenceBridge;





    constructor(){


        this.proposalEngine =

            new ConstitutionEvolutionProposalContextEngine();



        this.impactEngine =

            new ConstitutionImpactAnalysisEngine();



        this.riskEngine =

            new ConstitutionEvolutionRiskAssessmentEngine();



        this.evidenceBridge =

            new ConstitutionEvolutionGovernanceEvidenceBridge();

    }





    execute(

        request:

            ConstitutionEvolutionCoordinatorRequest

    ):

        ConstitutionEvolutionCoordinatorResult {



        const learningEvidence:

    ConstitutionLearningGovernanceEvidence = {


            evidenceId:

                `LEARN-${Date.now()}`,


            entityId:

                request.constitutionId,


            planId:

                "EVOLUTION-PLAN",


            patternType:

                request.targetArea,


            level:

                "IMPORTANT",


            confidence:

                request.confidence,


            summary:

                request.sourceLearning,


            createdAt:

                Date.now()

        };





        const proposal =

            this.proposalEngine.create(

                learningEvidence

            );





        const impact =

            this.impactEngine.analyze(

                proposal

            );





        const risk =

            this.riskEngine.assess(

                impact

            );





        const evidence =

            this.evidenceBridge.adapt(

                impact,

                risk

            );





        const maturityIndex =

            this.calculateMaturityIndex(

                evidence.confidence,

                evidence.evidenceLevel

            );





        const maturityStatus =

            maturityIndex >= 0.8

                ? "MATURE"

                : maturityIndex >= 0.5

                    ? "DEVELOPING"

                    : "IMMATURE";





        return {


            constitutionId:

                evidence.constitutionId,


            proposalId:

                evidence.proposalId,


            impactLevel:

                evidence.impactLevel,


            riskLevel:

                evidence.riskLevel,


            evidenceLevel:

                evidence.evidenceLevel,


            governanceEvidenceCreated:

                true,


            confidence:

                evidence.confidence,


            maturityIndex,


            maturityStatus,


            generatedAt:

                Date.now()

        };

    }





    private calculateMaturityIndex(

        confidence:

            number,


        evidenceLevel:

            string

    ):

        number {



        const evidenceWeight =

            evidenceLevel === "CRITICAL"

                ? 1

                : evidenceLevel === "REVIEW"

                    ? 0.75

                    : 0.5;





        return Number(

            (

                confidence *

                evidenceWeight

            )

            .toFixed(2)

        );

    }

}