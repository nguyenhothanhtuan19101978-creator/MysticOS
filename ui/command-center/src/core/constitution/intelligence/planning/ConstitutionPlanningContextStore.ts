import type {

    ConstitutionPlanningContext

} from "./ConstitutionPlanningContextContract";



export class ConstitutionPlanningContextStore {



    private contexts:

        ConstitutionPlanningContext[] = [];





    add(

        context:

            ConstitutionPlanningContext

    ):

        ConstitutionPlanningContext[] {


        this.contexts.push(

            context

        );


        return this.contexts;

    }





    find(

        entityId:

            string

    ):

        ConstitutionPlanningContext | undefined {


        return this.contexts.find(

            item =>

                item.entityId === entityId

        );

    }

}