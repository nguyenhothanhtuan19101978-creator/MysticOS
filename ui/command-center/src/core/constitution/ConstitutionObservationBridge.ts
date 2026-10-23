import type {

    ConstitutionQueryService

} from "./ConstitutionQueryService";


import type {

    ConstitutionObservationSnapshot

} from "./ConstitutionObservationSnapshot";







/**
 * MysticOS Constitution Observation Bridge
 *
 * Read-only observation gateway.
 *
 * No mutation authority.
 */
export class ConstitutionObservationBridge {



    private readonly query:
        ConstitutionQueryService;



    constructor(

        query:
            ConstitutionQueryService

    ){


        this.query =
            query;


    }







    observe():

    ConstitutionObservationSnapshot {



        const snapshot =

            this.query
                .getSnapshot();




        return {


            active:

                snapshot.active,



            ruleCount:

                snapshot.ruleCount,



            auditCount:

                snapshot.auditCount,



            capturedAt:

                Date.now()


        };


    }



}