/**
 * MysticOS Unified Bootstrap Runner
 *
 * MXA-AUTO-002.A.5
 */


import {
    UnifiedBootstrapReport
}
from "./UnifiedBootstrapReport";


import {
    GovernanceVerification
}
from "../governance/GovernanceVerification";


import {
    BootstrapRuntimeValidator
}
from "../verification/BootstrapRuntimeValidator";


export class UnifiedBootstrapRunner {



    run(context:any){


        const runtime =
            new BootstrapRuntimeValidator()
                .run();



        const governance =
            new GovernanceVerification()
                .verify();



        return new UnifiedBootstrapReport()
            .generate({

                ...context,

                runtime,

                governance

            });


    }


}
