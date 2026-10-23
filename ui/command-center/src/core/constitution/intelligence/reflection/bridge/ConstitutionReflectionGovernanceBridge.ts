import type {

    ConstitutionIntelligenceReflectionReport

} from "../ConstitutionIntelligenceReflectionContract";



import type {

    ConstitutionReflectionGovernanceEvidence

} from "./ConstitutionReflectionGovernanceBridgeContract";



export class ConstitutionReflectionGovernanceBridge {



    adapt(

        report:

            ConstitutionIntelligenceReflectionReport

    ):

        ConstitutionReflectionGovernanceEvidence {



        let priority:

            "LOW"

            | "MEDIUM"

            | "HIGH";





        if(

            report.status === "DEGRADED"

        ){

            priority =

                "HIGH";

        }

        else if(

            report.status === "WARNING"

        ){

            priority =

                "MEDIUM";

        }

        else {

            priority =

                "LOW";

        }





        return {


            evidenceId:

                `REFLECTION-GOV-${Date.now()}`,


            constitutionId:

                report.constitutionId,


            priority,


            reflectionStatus:

                report.status,


            intelligenceScore:

                report.intelligenceScore,


            summary:

                report.recommendation,


            createdAt:

                Date.now()

        };

    }

}