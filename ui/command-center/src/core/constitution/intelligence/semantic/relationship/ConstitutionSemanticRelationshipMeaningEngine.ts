import type {

    ConstitutionKnowledgeRelationship

} from "../../knowledge/graph/ConstitutionKnowledgeRelationshipContract";



import type {

    ConstitutionSemanticRelationship

} from "./ConstitutionSemanticRelationshipContract";



export class ConstitutionSemanticRelationshipMeaningEngine {



    analyze(

        relationship:

            ConstitutionKnowledgeRelationship

    ):

        ConstitutionSemanticRelationship {



        let meaning:

            "FOUNDATION_SUPPORT"

            | "GOVERNANCE_DEPENDENCY"

            | "EVIDENCE_DERIVATION"

            | "CAPABILITY_ASSOCIATION";





        switch(

            relationship.type

        ){


            case "SUPPORTS":

                meaning =

                    "FOUNDATION_SUPPORT";

                break;



            case "DEPENDS_ON":

                meaning =

                    "GOVERNANCE_DEPENDENCY";

                break;



            case "DERIVED_FROM":

                meaning =

                    "EVIDENCE_DERIVATION";

                break;



            default:

                meaning =

                    "CAPABILITY_ASSOCIATION";

        }





        return {


            relationshipId:

                relationship.relationshipId,


            sourceEntityId:

                relationship.sourceEntityId,


            targetEntityId:

                relationship.targetEntityId,


            meaning,


            explanation:

                `Semantic meaning mapped from ${relationship.type}`,


            confidence:

                relationship.confidence,


            createdAt:

                Date.now()

        };

    }

}