import type {

    ConstitutionSemanticContextResult

} from "../context/ConstitutionSemanticContextContract";



import type {

    ConstitutionSemanticGovernanceEvidence

} from "./ConstitutionSemanticGovernanceEvidenceContract";



export class ConstitutionSemanticGovernanceBridge {



    adapt(

        context:

            ConstitutionSemanticContextResult

    ):

        ConstitutionSemanticGovernanceEvidence {



        let priority:

            "LOW"

            | "MEDIUM"

            | "HIGH";





        if(

            context.semanticConfidence >= 0.8

        ){

            priority =

                "HIGH";

        }

        else if(

            context.semanticConfidence >= 0.4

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

                `SEMANTIC-GOV-${Date.now()}`,


            constitutionId:

                "CONSTITUTION-V1",


            entityId:

                context.entityId,


            priority,


            confidence:

                context.semanticConfidence,


            summary:

                context.understanding,


            createdAt:

                Date.now()

        };

    }

}