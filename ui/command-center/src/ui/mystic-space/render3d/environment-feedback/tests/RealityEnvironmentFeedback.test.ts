import {
test,
expect
}
from "vitest";


import {
RealityEnvironmentFeedbackRuntime
}
from "../runtime/RealityEnvironmentFeedbackRuntime";


test(

"environment feedback generates resonance",

()=>{


const state =

new RealityEnvironmentFeedbackRuntime()
.generate(
1,
1,
1
);



expect(
state.resonance
)
.toBe(1);


}

);

