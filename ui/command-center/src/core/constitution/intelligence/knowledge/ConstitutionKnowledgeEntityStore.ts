import type {

    ConstitutionKnowledgeEntity

} from "./ConstitutionKnowledgeEntityContract";



export class ConstitutionKnowledgeEntityStore {



    private entities:

        ConstitutionKnowledgeEntity[] = [];





    add(

        entity:

            ConstitutionKnowledgeEntity

    ):

        ConstitutionKnowledgeEntity[] {



        this.entities.push(

            entity

        );





        return this.entities;

    }





    list():

        ConstitutionKnowledgeEntity[] {



        return this.entities;

    }

}