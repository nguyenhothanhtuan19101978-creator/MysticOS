/**
 * Mystic Eye Risk Forecast Test
 *
 * MXA-EYE-009.A.2
 */


import {
 RiskForecaster
}
from "./prediction/RiskForecaster";



const forecaster =

new RiskForecaster();



const result =

forecaster.forecast({

    prediction:
    {

        futureTrend:
            "POSSIBLE_DEGRADATION",


        confidence:
            0.7


    }

});



console.log(
"🚨 Mystic Eye Risk Forecast"
);



console.log(

JSON.stringify(
result,
null,
2

)

);
