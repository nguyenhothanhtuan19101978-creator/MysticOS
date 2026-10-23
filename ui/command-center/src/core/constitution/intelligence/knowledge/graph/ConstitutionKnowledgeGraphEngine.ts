import type {

    ConstitutionKnowledgeRelationship

} from "./ConstitutionKnowledgeRelationshipContract";



export class ConstitutionKnowledgeGraphEngine {



    private relationships:

        ConstitutionKnowledgeRelationship[] = [];





    connect(

        relationship:

            ConstitutionKnowledgeRelationship

    ):

        ConstitutionKnowledgeRelationship[] {



        this.relationships.push(

            relationship

        );





        return this.relationships;

    }





    findByEntity(

        entityId:

            string

    ):

        ConstitutionKnowledgeRelationship[] {



        return this.relationships.filter(

            item =>

                item.sourceEntityId === entityId

                ||

                item.targetEntityId === entityId

        );

    }

}