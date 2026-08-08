import type {

    ConstitutionImpactAnalysis

} from "./ConstitutionImpactAnalysisContract";


import type {

    ConstitutionEvolutionRiskAssessment

} from "./ConstitutionEvolutionRiskAssessmentContract";



export class ConstitutionEvolutionRiskAssessmentEngine {



    assess(

        impact:

            ConstitutionImpactAnalysis

    ):

        ConstitutionEvolutionRiskAssessment {



        let riskLevel:

            "SAFE"

            | "CAUTION"

            | "CRITICAL";





        const riskFactors:

            string[] = [];





        if(

            impact.impactLevel === "HIGH"

        ){

            riskLevel =

                "CRITICAL";


            riskFactors.push(

                "High constitution impact",

                "Governance review required"

            );

        }

        else if(

            impact.impactLevel === "MEDIUM"

        ){

            riskLevel =

                "CAUTION";


            riskFactors.push(

                "Intelligence layer affected"

            );

        }

        else {

            riskLevel =

                "SAFE";


            riskFactors.push(

                "Limited impact scope"

            );

        }





        return {


            constitutionId:

                impact.constitutionId,


            proposalId:

                impact.proposalId,


            impactLevel:

                impact.impactLevel,


            riskLevel,


            riskFactors,


            confidence:

                impact.confidence,


            createdAt:

                Date.now()

        };

    }

}