 /**
 * Mystic Intelligence Framework
 *
 * GetConstitutionStatusCommand
 *
 * MCK-028.4
 *
 * Read-only Constitution status query.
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







export class GetConstitutionStatusCommand

implements IntelligenceCommand {



    public readonly id =

        "get-constitution-status";



    public readonly description =

        "Get Constitution current status";





    private readonly queryService:

        ConstitutionQueryService;







    constructor(

        queryService:

            ConstitutionQueryService

    ){


        this.queryService =

            queryService;


    }







    async execute(

        _payload?: unknown

    ):

    Promise<IntelligenceCommandResult>{

        void _payload;



        return {


            success:true,


            data:

                this.queryService
                    .getStatus()


        };


    }


}
