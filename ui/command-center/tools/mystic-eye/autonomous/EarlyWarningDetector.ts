/**
 * Mystic Eye Early Warning Detector
 *
 * MXA-EYE-007.A.3
 */


import {
 EarlyWarning
}
from "./EarlyWarning";



export class EarlyWarningDetector {



    detect(
        signal:any
    ){


        let warning =
        null;



        if(
            signal.health !== undefined &&
            signal.health < 80
        ){

            warning = {


                area:
                    "SYSTEM_HEALTH",


                severity:
                    signal.health < 60
                    ? "HIGH"
                    : "MEDIUM",



                reason:
                    "Runtime health below expected level"



            };

        }



        const result:
        EarlyWarning = {


            source:
                "MYSTIC_EYE",


            type:
                "EARLY_WARNING",



            warning,



            authority:
                "PERCEPTION_ONLY"



        };



        return result;


    }



}
