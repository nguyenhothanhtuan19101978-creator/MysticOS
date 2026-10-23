/**
 * MysticOS Constitution Query Service
 *
 * MCK-028.2-A/B
 *
 * Read-only governance observation layer.
 */


import type {

    ConstitutionService

} from "./ConstitutionService";


import type {

    ConstitutionSnapshot

} from "./ConstitutionSnapshot";





export class ConstitutionQueryService {



    private readonly constitution:
        ConstitutionService;





    constructor(

        constitution:
            ConstitutionService

    ){


        this.constitution =
            constitution;


    }







    getStatus(){


        return {


            active:

                this.constitution
                    .isActive(),



            rules:

                this.constitution
                    .registry
                    .list(),



            auditCount:

                this.constitution
                    .audit
                    .history()
                    .length


        };


    }







    getAuditHistory(){


        return this.constitution
            .audit
            .history();


    }







    getSnapshot():

    ConstitutionSnapshot {


        return {


            active:

                this.constitution
                    .isActive(),



            ruleCount:

                this.constitution
                    .registry
                    .list()
                    .length,



            auditCount:

                this.constitution
                    .audit
                    .history()
                    .length,



            generatedAt:

                Date.now()


        };


    }



}