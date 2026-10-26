 /**
 * Mystic Intelligence Framework
 *
 * GetConstitutionRulesCommand
 *
 * MCK-028.4
 *
 * Read-only Constitution rules query.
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







export class GetConstitutionRulesCommand

implements IntelligenceCommand {



    public readonly id =

        "get-constitution-rules";



    public readonly description =

        "Get active Constitution rules";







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





        const status =

            this.queryService

                .getStatus();





        return {


            success:true,


            data:


                status.rules


        };



    }



}
