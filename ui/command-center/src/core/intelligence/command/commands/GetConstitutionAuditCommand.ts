 /**
 * Mystic Intelligence Framework
 *
 * GetConstitutionAuditCommand
 *
 * MCK-028.4
 *
 * Read-only Constitution audit query.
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







export class GetConstitutionAuditCommand

implements IntelligenceCommand {



    public readonly id =

        "get-constitution-audit";



    public readonly description =

        "Get Constitution audit history";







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

                    .getAuditHistory()


        };



    }



}
