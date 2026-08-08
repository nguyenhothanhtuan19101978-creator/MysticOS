import type {

    ConstitutionSemanticEntity

} from "./ConstitutionSemanticEntityContract";



export class ConstitutionSemanticEntityStore {



    private entities:

        ConstitutionSemanticEntity[] = [];





    register(

        entity:

            ConstitutionSemanticEntity

    ):

        ConstitutionSemanticEntity[] {



        this.entities.push(

            entity

        );





        return this.entities;

    }





    find(

        entityId:

            string

    ):

        ConstitutionSemanticEntity | undefined {



        return this.entities.find(

            item =>

                item.entityId === entityId

        );

    }

}