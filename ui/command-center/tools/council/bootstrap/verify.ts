/**
 * MysticOS Bootstrap Verification Command
 *
 * MXA-AUTO-002.A.3.3
 */


import {
    BootstrapRuntimeValidator
}
from "./verification/BootstrapRuntimeValidator";


console.log(
    "🛡️ Bootstrap Runtime Verification"
);


console.log(

    JSON.stringify(

        new BootstrapRuntimeValidator()
            .run(),

        null,

        2

    )

);
