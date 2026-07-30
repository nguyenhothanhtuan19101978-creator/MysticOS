/**
 * Mystic Eye History Store Test
 *
 * MXA-EYE-008.A.1
 */


import {
 PerceptionHistoryStore
}
from "./memory/PerceptionHistoryStore";



const store =

new PerceptionHistoryStore();



store.save({

    health:
        100,


    status:
        "STABLE"

});



store.save({

    health:
        70,


    status:
        "WARNING"

});



console.log(
"📚 Mystic Eye Perception History"
);



console.log(

JSON.stringify(
store.getHistory(),
null,
2

)

);
