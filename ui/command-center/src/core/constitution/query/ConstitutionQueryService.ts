/**
 * MysticOS Constitution Query
 *
 * Constitution Query Service v1.0
 *
 * Responsibility:
 * - Provide readonly access to Constitution Command State
 * - Serve Command Center query layer
 *
 * Boundary:
 * - Query only
 * - No mutation
 * - No authority
 * - No execution
 */


import type {
    ConstitutionQueryResult
} from "./ConstitutionQueryResult";


import type {
    ConstitutionCommandService
} from "../command/ConstitutionCommandService";



export class ConstitutionQueryService {


    private readonly commandService:
        ConstitutionCommandService;



    constructor(
        commandService:
            ConstitutionCommandService
    ) {

        this.commandService =
            commandService;
    }




    public queryState():
        ConstitutionQueryResult {


        return {

            query:
                "constitution.state",


            state:
                this.commandService.getState(),


            success:
                true,


            timestamp:
                Date.now(),


            readonly:
                true
        };
    }
}