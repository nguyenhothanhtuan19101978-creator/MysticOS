/**
 * MysticOS Decision History Command
 *
 * MXA-AUTO-002.B.4
 */


import {
    DecisionHistoryReader
}
from "./decision/storage/DecisionHistoryReader";


console.log(
    "📜 Founder Decision History"
);


console.log(

    JSON.stringify(

        new DecisionHistoryReader()
            .read(),

        null,

        2

    )

);
