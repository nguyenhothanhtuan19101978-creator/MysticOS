import type {

    ConstitutionImpactAnalysis

} from "./ConstitutionImpactAnalysisContract";


import type {

    ConstitutionEvolutionRiskAssessment

} from "./ConstitutionEvolutionRiskAssessmentContract";


import type {

    ConstitutionEvolutionGovernanceEvidence

} from "./ConstitutionEvolutionGovernanceEvidenceContract";



export class ConstitutionEvolutionGovernanceEvidenceBridge {



    adapt(

        impact:

            ConstitutionImpactAnalysis,


        risk:

            ConstitutionEvolutionRiskAssessment

    ):

        ConstitutionEvolutionGovernanceEvidence {



        let evidenceLevel:

            "INFORMATIONAL"

            | "REVIEW"

            | "CRITICAL";





        if(

            risk.riskLevel === "CRITICAL"

        ){

            evidenceLevel =

                "CRITICAL";

        }

        else if(

            risk.riskLevel === "CAUTION"

        ){

            evidenceLevel =

                "REVIEW";

        }

        else {

            evidenceLevel =

                "INFORMATIONAL";

        }





        return {


            constitutionId:

                impact.constitutionId,


            proposalId:

                impact.proposalId,


            impactLevel:

                impact.impactLevel,


            riskLevel:

                risk.riskLevel,


            evidenceLevel,


            summary:

                `Evolution proposal impact ${impact.impactLevel}, risk ${risk.riskLevel}`,


            confidence:

                risk.confidence,


            createdAt:

                Date.now()

        };

    }

}