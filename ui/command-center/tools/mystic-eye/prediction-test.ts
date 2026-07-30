/**
 * Mystic Eye Prediction Test
 *
 * MXA-EYE-005.A.3
 */


import {
 PerceptionPredictor
}
from "./intelligence/PerceptionPredictor";



const predictor =

new PerceptionPredictor();



const result =

predictor.predict([

 {

    health:
    100

 }

]);



console.log(
"🔮 Mystic Eye Perception Prediction"
);



console.log(

JSON.stringify(
result,
null,
2
)

);
