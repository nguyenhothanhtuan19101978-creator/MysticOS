/**
 * Mystic Eye Lesson Memory Test
 *
 * MXA-EYE-002.A.2
 */


import {
 LessonMemoryStore
}
from "./learning/storage/LessonMemoryStore";



const store =

new LessonMemoryStore();



const result =

store.save({

    category:
        "SYSTEM_HEALTH",


    lesson:
        "Warning signals should be tracked continuously",


    source:
        "MYSTIC_EYE"


});



console.log(
"📚 Mystic Eye Lesson Stored"
);



console.log(

JSON.stringify(
result,
null,
2
)

);



console.log(
"Lesson History:"
);



console.log(

JSON.stringify(
store.load(),
null,
2
)

);
