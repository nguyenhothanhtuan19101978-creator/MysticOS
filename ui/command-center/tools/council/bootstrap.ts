/**
 * MysticOS Council Bootstrap Command
 *
 * MXA-AUTO-002.A.2
 */

import {
    CouncilBootstrap
}
from "./bootstrap/CouncilBootstrap";


const result =
    new CouncilBootstrap()
        .run();


console.log(
    "🧠 MysticOS Council Bootstrap"
);


console.log(
    JSON.stringify(
        result,
        null,
        2
    )
);
