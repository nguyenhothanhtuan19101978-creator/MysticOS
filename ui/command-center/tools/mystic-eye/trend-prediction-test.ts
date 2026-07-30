/**
 * Mystic Eye Trend Prediction Test
 *
 * MXA-EYE-009.A.1
 */


import {
 TrendPredictionEngine
}
from "./prediction/TrendPredictionEngine";



const engine =

new TrendPredictionEngine();



const result =

engine.predict({

    timeline:
    {

        trend:
            "DECLINING"

    }

});



console.log(
"🔮 Mystic Eye Trend Prediction"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
