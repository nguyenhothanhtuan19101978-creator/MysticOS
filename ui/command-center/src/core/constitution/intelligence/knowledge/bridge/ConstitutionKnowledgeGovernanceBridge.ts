import type {

    ConstitutionKnowledgeContextResult

} from "../query/ConstitutionKnowledgeQueryContract";



import type {

    ConstitutionKnowledgeGovernanceEvidence

} from "./ConstitutionKnowledgeGovernanceEvidenceContract";



export class ConstitutionKnowledgeGovernanceBridge {



    adapt(

        context:

            ConstitutionKnowledgeContextResult

    ):

        ConstitutionKnowledgeGovernanceEvidence {



        let priority:

            "LOW"

            | "MEDIUM"

            | "HIGH";





        if(

            context.relationshipCount > 5

        ){

            priority =

                "HIGH";

        }

        else if(

            context.relationshipCount > 0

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

                `KNOWLEDGE-GOV-${Date.now()}`,


            constitutionId:

                "CONSTITUTION-V1",


            priority,


            entityId:

                context.entityId,


            relationshipCount:

                context.relationshipCount,


            summary:

                `Knowledge context contains ${context.relationshipCount} relationships`,


            createdAt:

                Date.now()

        };

    }

}