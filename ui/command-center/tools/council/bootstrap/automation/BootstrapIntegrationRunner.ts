/**
 * MysticOS Bootstrap Integration Runner
 *
 * MXA-AUTO-002.A.3.2
 */


import {
    BootstrapIntegrationRegistry
}
from "./BootstrapIntegrationRegistry";


export class BootstrapIntegrationRunner {


    run(){


        const registry =
            new BootstrapIntegrationRegistry();


        return {

            pipeline:
                "BOOTSTRAP_INTEGRATION",


            verified:
                registry.verify(),


            capabilities:
                registry.list()

        };


    }


}
