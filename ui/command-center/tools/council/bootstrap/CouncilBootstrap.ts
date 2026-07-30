/**
 * MysticOS Council Bootstrap
 *
 * MXA-AUTO-002.A.1
 *
 * Read only startup intelligence.
 */


import {
    SessionContextReader
}
from "./SessionContextReader";


import {
    BootstrapReport
}
from "./BootstrapReport";



export class CouncilBootstrap {



    run(){


        const session =
            new SessionContextReader()
                .read();



        return new BootstrapReport()
            .generate({

                previousSession:
                    session

            });


    }


}
