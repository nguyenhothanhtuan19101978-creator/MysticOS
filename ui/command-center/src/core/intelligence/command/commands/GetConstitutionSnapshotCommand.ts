/**
 * Mystic Intelligence Framework
 *
 * GetConstitutionSnapshotCommand
 *
 * MCK-028.2-C
 *
 * Read-only Constitution query.
 */


import type {

    ConstitutionQueryService

} from "../../../constitution/ConstitutionQueryService";


import type {

    IntelligenceCommand

} from "../IntelligenceCommand";


import type {

    IntelligenceCommandResult

} from "../IntelligenceCommandResult";







export class GetConstitutionSnapshotCommand

implements IntelligenceCommand {



    public readonly id =

        "get-constitution-snapshot";



    public readonly description =

        "Get current MysticOS Constitution snapshot";





    private readonly query:
        ConstitutionQueryService;







    constructor(

        query:
            ConstitutionQueryService

    ){


        this.query =
            query;


    }







    async execute(

        _payload?: unknown

    ):
    Promise<IntelligenceCommandResult> {

        void _payload;



        return {


            success:true,


            data:

                this.query
                    .getSnapshot(),



};


    }



}



