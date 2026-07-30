/**
 * MysticOS Bootstrap Automation Command
 *
 * MXA-AUTO-002.A.3.2
 */


import {
    BootstrapIntegrationRunner
}
from "./automation/BootstrapIntegrationRunner";


console.log(
    "⚙️ Bootstrap Automation"
);


console.log(

    JSON.stringify(

        new BootstrapIntegrationRunner()
            .run(),

        null,

        2

    )

);
