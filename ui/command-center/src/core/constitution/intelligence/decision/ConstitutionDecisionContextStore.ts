import type {

    ConstitutionDecisionContext

} from "./ConstitutionDecisionContextContract";



export class ConstitutionDecisionContextStore {



    private contexts:

        ConstitutionDecisionContext[] = [];





    add(

        context:

            ConstitutionDecisionContext

    ):

        ConstitutionDecisionContext[] {


        this.contexts.push(

            context

        );


        return this.contexts;

    }





    find(

        entityId:

            string

    ):

        ConstitutionDecisionContext | undefined {



        return this.contexts.find(

            item =>

                item.entityId === entityId

        );

    }

}