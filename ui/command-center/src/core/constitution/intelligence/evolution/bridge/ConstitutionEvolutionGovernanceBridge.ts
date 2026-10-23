import type {

    ConstitutionMaturityTrendReport

} from "../trend/ConstitutionMaturityTrendContract";



import type {

    ConstitutionEvolutionGovernanceEvidence

} from "./ConstitutionEvolutionGovernanceBridgeContract";



export class ConstitutionEvolutionGovernanceBridge {



    adapt(

        trend:

            ConstitutionMaturityTrendReport

    ):

        ConstitutionEvolutionGovernanceEvidence {



        let priority:

            "LOW"

            | "MEDIUM"

            | "HIGH";





        if(

            trend.status === "DECLINING"

        ){

            priority =

                "HIGH";

        }

        else if(

            trend.status === "STABLE"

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

                `EVOLUTION-GOV-${Date.now()}`,


            constitutionId:

                trend.constitutionId,


            priority,


            maturityStatus:

                trend.status,


            maturityIndex:

                trend.currentIndex,


            summary:

                `Intelligence maturity trend: ${trend.status}`,


            createdAt:

                Date.now()

        };

    }

}