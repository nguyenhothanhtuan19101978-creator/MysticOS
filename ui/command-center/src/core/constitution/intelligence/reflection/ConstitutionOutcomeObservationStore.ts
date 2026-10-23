import type {

    ConstitutionOutcomeObservation

} from "./ConstitutionOutcomeObservationContract";



export class ConstitutionOutcomeObservationStore {



    private observations:

        ConstitutionOutcomeObservation[] = [];





    add(

        observation:

            ConstitutionOutcomeObservation

    ):

        ConstitutionOutcomeObservation[] {



        this.observations.push(

            observation

        );


        return this.observations;

    }





    findByEntity(

        entityId:

            string

    ):

        ConstitutionOutcomeObservation[] {



        return this.observations.filter(

            item =>

                item.entityId === entityId

        );

    }

}