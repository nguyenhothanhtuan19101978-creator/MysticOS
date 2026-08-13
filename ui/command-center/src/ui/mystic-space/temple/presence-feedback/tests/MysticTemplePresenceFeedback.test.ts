import {

test,

expect

}

from "vitest";


import {

MysticTemplePresenceFeedbackRuntime

}

from "../runtime/MysticTemplePresenceFeedbackRuntime";


test(

"temple creates autonomous presence feedback",

()=>{


const state =

new MysticTemplePresenceFeedbackRuntime()

.evaluate(

1,

1,

1

);



expect(

state.feedbackState

)

.toBe(

"AUTONOMOUS_PRESENCE_FEEDBACK"

);


}

);
