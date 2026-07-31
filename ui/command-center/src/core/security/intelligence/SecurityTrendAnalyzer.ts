import {

    securityTelemetryHistory

}
from "./SecurityTelemetryHistory";


import type {

    SecurityTrendInsight

}
from "./SecurityTrendTypes";





export class SecurityTrendAnalyzer {



    analyze():

        SecurityTrendInsight {



        const history =

            securityTelemetryHistory.getAll();





        if(

            history.length < 2

        ){


            return {


                direction:

                    "STABLE",


                previousRiskScore:

                    0,


                currentRiskScore:

                    history[0]?.riskScore ?? 0,


                change:

                    0,


                message:

                    "Insufficient telemetry history",


                generatedAt:

                    Date.now()


            };


        }






        const previous =

            history[

                history.length - 2

            ];



        const current =

            history[

                history.length - 1

            ];





        const change =

            current.riskScore

            -

            previous.riskScore;





        let direction:

            SecurityTrendInsight["direction"] =

                "STABLE";



        if(

            change > 10

        ){

            direction =

                "ESCALATING";

        }

        else if(

            change < -10

        ){

            direction =

                "IMPROVING";

        }





        return {


            direction,


            previousRiskScore:

                previous.riskScore,


            currentRiskScore:

                current.riskScore,


            change,



            message:

                `Security trend ${direction.toLowerCase()}`,



            generatedAt:

                Date.now()


        };


    }


}





export const securityTrendAnalyzer =

    new SecurityTrendAnalyzer();
