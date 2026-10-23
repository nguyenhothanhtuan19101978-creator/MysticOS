import type {

    ConstitutionReasoningContext

} from "./ConstitutionReasoningContextContract";



export class ConstitutionReasoningContextStore {



    private contexts:

        ConstitutionReasoningContext[] = [];





    add(

        context:

            ConstitutionReasoningContext

    ):

        ConstitutionReasoningContext[] {



        this.contexts.push(

            context

        );





        return this.contexts;

    }





    find(

        entityId:

            string

    ):

        ConstitutionReasoningContext | undefined {



        return this.contexts.find(

            item =>

                item.entityId === entityId

        );

    }

}