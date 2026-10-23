import type {

    ConstitutionExecutionContext

} from "./ConstitutionExecutionContextContract";



export class ConstitutionExecutionContextStore {



    private contexts:

        ConstitutionExecutionContext[] = [];





    add(

        context:

            ConstitutionExecutionContext

    ):

        ConstitutionExecutionContext[] {


        this.contexts.push(

            context

        );


        return this.contexts;

    }





    find(

        entityId:

            string

    ):

        ConstitutionExecutionContext | undefined {



        return this.contexts.find(

            item =>

                item.entityId === entityId

        );

    }

}